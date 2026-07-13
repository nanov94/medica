# Updated Medical Profile Schema

## `medical_profiles`

Базовая карточка пациента.  
Хранит только относительно стабильные данные.

| field | type | note |
|---|---|---|
| `id` | uuid PK | id медицинского профиля |
| `full_name` | varchar | имя пациента |
| `date_of_birth` | date nullable | дата рождения |
| `sex_at_birth` | varchar | `male / female / intersex / unknown` |
| `gender` | varchar nullable | опционально |
| `blood_type` | varchar | `O / A / B / AB / unknown` |
| `rh_factor` | varchar | `positive / negative / unknown` |
| `height_cm` | numeric nullable | рост |
| `weight_kg` | numeric nullable | текущий вес / последний известный вес |
| `emergency_contact_name` | varchar nullable | экстренный контакт |
| `emergency_contact_phone` | varchar nullable | телефон |
| `emergency_notes` | text nullable | важные заметки |
| `created_at` | timestamptz | дата создания |
| `updated_at` | timestamptz | дата обновления |

---

## `medical_events`

Временная ось медицинской истории.

| field | type | note |
|---|---|---|
| `id` | uuid PK | id события |
| `medical_profile_id` | uuid FK | → `medical_profiles.id` |
| `type` | varchar | `doctor_visit / lab_test / imaging / procedure / surgery / document / hospitalization / other` |
| `title` | varchar | название события |
| `description` | text nullable | описание |
| `event_date` | timestamptz | дата события |
| `doctor` | varchar nullable | врач |
| `clinic` | varchar nullable | клиника |
| `location` | varchar nullable | место |
| `created_at` | timestamptz | дата создания |
| `updated_at` | timestamptz | дата обновления |

---

## `medical_documents`

More details here - docs\database\medical_documents.md

Файлы и документы.

| field | type | note |
|---|---|---|
| `id` | uuid PK | id документа |
| `medical_profile_id` | uuid FK | → `medical_profiles.id` |
| `event_id` | uuid FK nullable | → `medical_events.id` |
| `title` | varchar | название документа |
| `type` | varchar | `lab_result / prescription / imaging / report / discharge / other` |
| `file_url` | text | ссылка на файл |
| `mime_type` | varchar nullable | тип файла |
| `uploaded_at` | timestamptz | дата загрузки |
| `created_at` | timestamptz | дата создания |
| `updated_at` | timestamptz | дата обновления |

---

## `patient_observations`

Симптомы, самочувствие и заметки пациента.

| field | type | note |
|---|---|---|
| `id` | uuid PK | id наблюдения |
| `medical_profile_id` | uuid FK | → `medical_profiles.id` |
| `event_id` | uuid FK nullable | связь с событием → `medical_events.id` |
| `source_document_id` | uuid FK nullable | → `medical_documents.id` |
| `type` | varchar | `symptom / note / side_effect / mood / sleep / other` |
| `title` | varchar | краткое название |
| `description` | text nullable | подробности |
| `severity` | integer nullable | 1–10 |
| `observed_at` | timestamptz | дата наблюдения |
| `body_area` | varchar nullable | область тела |
| `created_at` | timestamptz | дата создания |
| `updated_at` | timestamptz | дата обновления |

---

## `measurements`

Числовые показатели для графиков и аналитики.

| field | type | note |
|---|---|---|
| `id` | uuid PK | id измерения |
| `medical_profile_id` | uuid FK | → `medical_profiles.id` |
| `event_id` | uuid FK nullable | связь с событием → `medical_events.id` |
| `source_document_id` | uuid FK nullable | → `medical_documents.id` |
| `name` | varchar | `blood_pressure / temperature / weight / glucose / etc` |
| `value` | numeric nullable | значение |
| `value_text` | varchar nullable | если значение нечисловое |
| `unit` | varchar nullable | единица измерения |
| `reference_range` | varchar nullable | референс |
| `measured_at` | timestamptz | дата измерения |
| `source` | varchar nullable | `manual / lab / device / document / ai_extracted` |
| `notes` | text nullable | заметки |
| `created_at` | timestamptz | дата создания |
| `updated_at` | timestamptz | дата обновления |

---

## `treatments`

Лекарства, БАДы, физиотерапия, диеты и другие назначения.

| field | type | note |
|---|---|---|
| `id` | uuid PK | id лечения |
| `medical_profile_id` | uuid FK | → `medical_profiles.id` |
| `event_id` | uuid FK nullable | в рамках какого события назначено → `medical_events.id` |
| `source_document_id` | uuid FK nullable | → `medical_documents.id` |
| `type` | varchar | `medication / supplement / physiotherapy / diet / exercise / other` |
| `name` | varchar | название |
| `dosage` | varchar nullable | дозировка |
| `frequency` | varchar nullable | частота |
| `route` | varchar nullable | `oral / injection / topical / inhalation / other` |
| `start_date` | date nullable | начало |
| `end_date` | date nullable | окончание |
| `status` | varchar | `active / paused / stopped / completed / unknown` |
| `reason` | varchar nullable | причина назначения |
| `prescribed_by` | varchar nullable | кто назначил |
| `notes` | text nullable | заметки |
| `created_at` | timestamptz | дата создания |
| `updated_at` | timestamptz | дата обновления |

---

## `physiological_cycles`

Физиологические циклы, в v1 — менструальный цикл.

| field | type | note |
|---|---|---|
| `id` | uuid PK | id записи |
| `medical_profile_id` | uuid FK | → `medical_profiles.id` |
| `type` | varchar | `menstrual_cycle / other` |
| `start_date` | date | начало цикла |
| `end_date` | date nullable | конец цикла |
| `flow_intensity` | varchar nullable | `light / medium / heavy / unknown` |
| `pain_level` | integer nullable | 1–10 |
| `symptoms` | jsonb nullable | симптомы |
| `notes` | text nullable | заметки |
| `created_at` | timestamptz | дата создания |
| `updated_at` | timestamptz | дата обновления |

---

## `medical_conditions`

Диагнозы, аллергии, противопоказания и непереносимости.

| field | type | note |
|---|---|---|
| `id` | uuid PK | id состояния |
| `medical_profile_id` | uuid FK | → `medical_profiles.id` |
| `event_id` | uuid FK nullable | где выявлено → `medical_events.id` |
| `source_document_id` | uuid FK nullable | → `medical_documents.id` |
| `type` | varchar | `diagnosis / allergy / intolerance / contraindication / other` |
| `name` | varchar | название |
| `status` | varchar | `active / resolved / past / unknown` |
| `severity` | varchar nullable | `mild / moderate / severe / unknown` |
| `reaction` | varchar nullable | для аллергий |
| `diagnosed_at` | date nullable | дата выявления |
| `resolved_at` | date nullable | дата завершения |
| `notes` | text nullable | заметки |
| `created_at` | timestamptz | дата создания |
| `updated_at` | timestamptz | дата обновления |

---

# Important Rule

`medical_profiles` хранит только **базовую анкету пациента**.

Исторические данные должны храниться отдельно:

| данные | где хранить |
|---|---|
| текущий вес | `medical_profiles.weight_kg` |
| история веса | `measurements` |
| рост | `medical_profiles.height_cm` |
| давление | `measurements` |
| температура | `measurements` |
| аллергии | `medical_conditions` |
| диагнозы | `medical_conditions` |
| лекарства | `treatments` |
| операции | `medical_events` |
| документы | `medical_documents` |
| симптомы | `patient_observations` |
| цикл | `physiological_cycles` |

---

# Final Shape

```text
medical_profiles
├── medical_events
│   ├── doctor_visit
│   ├── lab_test
│   ├── imaging
│   ├── procedure
│   ├── surgery
│   ├── hospitalization
│   └── document
│
├── medical_documents
├── patient_observations
├── measurements
├── treatments
├── physiological_cycles
└── medical_conditions
```