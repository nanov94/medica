
# `medical_documents`

Медицинские документы и файлы пациента.

Документ — это **оригинальный источник информации**: PDF, фото, скан, изображение, выписка, анализ, назначение, рецепт, заключение врача и т.д.

Документ не должен заменять медицинские факты.  
Факты из документа могут быть извлечены в другие таблицы:

- `measurements`
- `medical_conditions`
- `treatments`
- `medical_events`
- `patient_observations`

---

## Main idea

```text
medical_profiles
└── medical_documents
        ├── original file
        ├── metadata
        ├── parsing status
        ├── extracted text
        └── links to medical facts
```

---

## Table

| field | type | note |
|---|---|---|
| `id` | uuid PK | id документа |
| `medical_profile_id` | uuid FK | → `medical_profiles.id` |
| `event_id` | uuid FK nullable | → `medical_events.id`, если документ связан с событием |
| `uploaded_by_user_id` | uuid FK nullable | → `users.id`, кто загрузил |
| `title` | varchar | название документа |
| `document_type` | varchar | тип документа |
| `file_url` | text | путь/ссылка на файл в storage |
| `file_name` | varchar nullable | оригинальное имя файла |
| `mime_type` | varchar nullable | `application/pdf`, `image/jpeg` и т.д. |
| `file_size_bytes` | bigint nullable | размер файла |
| `document_date` | date nullable | дата документа |
| `source` | varchar | `manual / telegram / import / ai / email / clinic` |
| `parse_status` | varchar | статус обработки |
| `extracted_text` | text nullable | извлечённый текст |
| `parsed_at` | timestamptz nullable | когда распарсили |
| `parse_error` | text nullable | ошибка парсинга |
| `notes` | text nullable | заметки пользователя |
| `created_at` | timestamptz | дата создания |
| `updated_at` | timestamptz | дата обновления |

---

## `document_type`

Тип медицинского документа.

Для v1 можно начать с простого enum:

```text
lab_result
prescription
doctor_report
discharge_summary
imaging
referral
sick_leave
insurance
invoice
photo
other
```

### Примеры

| document_type | meaning |
|---|---|
| `lab_result` | результаты анализов |
| `prescription` | назначение / рецепт |
| `doctor_report` | заключение врача |
| `discharge_summary` | выписка |
| `imaging` | снимок / УЗИ / МРТ / КТ |
| `referral` | направление |
| `photo` | фото симптома / кожи / документа |
| `invoice` | чек / оплата |
| `other` | неизвестный тип |

---

## `parse_status`

Статус обработки документа.

```text
not_started
queued
processing
parsed
failed
needs_review
```

| status | meaning |
|---|---|
| `not_started` | документ загружен, но ещё не обрабатывался |
| `queued` | поставлен в очередь на парсинг |
| `processing` | сейчас обрабатывается |
| `parsed` | текст/данные успешно извлечены |
| `failed` | обработка не удалась |
| `needs_review` | AI распарсил, но нужна проверка пользователем |

---

## Why `event_id` is nullable

Документ может быть связан с событием, но не обязан.

### Пример 1: документ как часть события

```text
medical_events
└── Визит к ЛОРу 12.03.2026
    └── medical_documents
        └── Заключение врача.pdf
```

### Пример 2: документ сам по себе

Пользователь просто загрузил старый анализ крови без создания события.

```text
medical_documents
└── Анализ крови 2024.pdf
```

Позже система может создать событие автоматически:

```text
medical_events
└── Анализ крови 2024
    └── medical_documents
        └── Анализ крови 2024.pdf
```

---

## Why keep original document

Оригинальный файл нужен всегда.

Даже если AI извлёк данные, документ остаётся источником истины.

Например:

```text
medical_documents
└── ОАК от 12.03.2026.pdf

measurements
├── гемоглобин = 130 г/л
├── лейкоциты = 5.4 × 10⁹/л
└── тромбоциты = 250 × 10⁹/л
```

Если пользователь сомневается в распознавании, можно открыть оригинальный PDF.

---

## Extracted facts

Документ может породить несколько медицинских фактов.

```text
medical_documents
└── Назначение терапевта.pdf
    ├── treatments: Амоксициллин
    ├── treatments: Линекс
    ├── medical_conditions: Острый тонзиллит
    └── patient_observations: боль в горле
```

Для этого лучше добавить поле `source_document_id` в доменные таблицы.

Например:

```md
## In extracted medical tables

| field | type | note |
|---|---|---|
| `source_document_id` | uuid FK nullable | → `medical_documents.id` |
| `source_event_id` | uuid FK nullable | → `medical_events.id` |
```

То есть связь будет такая:

```text
medical_documents.id
        ↓
source_document_id
        ↓
measurements / treatments / conditions / observations
```

---

## Recommended relation pattern

Я бы сделала так:

```text
medical_events
  1 ─── N medical_documents

medical_documents
  1 ─── N extracted facts

extracted facts:
  - measurements
  - treatments
  - medical_conditions
  - patient_observations
```

---

## Should documents and events be separate?

Да.

Потому что:

```text
event = что произошло
document = файл/доказательство/источник
```

Пример:

```text
event:
  "Визит к гинекологу"

documents:
  - заключение.pdf
  - рецепт.jpg
  - УЗИ.png
```

Один event может иметь много documents.

А один document может быть загружен без event.

---

## Should document store parsed medical data?

Нет, не как финальные данные.

В `medical_documents` можно хранить:

- `extracted_text`
- `parse_status`
- `parse_error`
- сырую AI-структуру, если нужно

Но финальные структурированные данные лучше хранить в отдельных таблицах:

- `measurements`
- `treatments`
- `medical_conditions`
- `patient_observations`

---

## Optional field: `extracted_json`

Для v1 можно добавить:

| field | type | note |
|---|---|---|
| `extracted_json` | jsonb nullable | сырая структура после AI-парсинга |

Это удобно, если AI достал данные, но пользователь ещё не подтвердил их.

```json
{
  "measurements": [
    {
      "name": "hemoglobin",
      "value": 130,
      "unit": "g/L"
    }
  ],
  "conditions": [],
  "treatments": []
}
```

После подтверждения пользователя эти данные можно перенести в нормальные таблицы.

---

## Better v1 schema

```md
## `medical_documents`

| field | type | note |
|---|---|---|
| `id` | uuid PK | id документа |
| `medical_profile_id` | uuid FK | профиль пациента |
| `event_id` | uuid FK nullable | связанное событие |
| `uploaded_by_user_id` | uuid FK nullable | кто загрузил |
| `title` | varchar | название |
| `document_type` | varchar | тип документа |
| `file_url` | text | путь к файлу |
| `file_name` | varchar nullable | оригинальное имя |
| `mime_type` | varchar nullable | тип файла |
| `file_size_bytes` | bigint nullable | размер |
| `document_date` | date nullable | дата документа |
| `source` | varchar | `manual / telegram / import / ai / email / clinic` |
| `parse_status` | varchar | `not_started / queued / processing / parsed / failed / needs_review` |
| `extracted_text` | text nullable | текст после OCR/парсинга |
| `extracted_json` | jsonb nullable | сырые структурированные данные |
| `parsed_at` | timestamptz nullable | когда распарсили |
| `parse_error` | text nullable | ошибка |
| `notes` | text nullable | заметки |
| `created_at` | timestamptz | дата создания |
| `updated_at` | timestamptz | дата обновления |
```

---

## Design decision

`medical_documents` — это не “место, где лежит медицина”.

Это **источник**, из которого медицина может быть извлечена.

Финальная модель:

```text
document uploaded
      ↓
OCR / parsing / AI extraction
      ↓
extracted_json
      ↓
user review
      ↓
structured medical tables
```

После подтверждения данные попадают в:

```text
measurements
treatments
medical_conditions
patient_observations
medical_events
```