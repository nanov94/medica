# ADR: User & Medical Profile Model

## Status

Proposed for v1

---

## Context

Приложение хранит медицинские данные пользователя в Telegram Mini App.

Важно разделить:

- аккаунт человека в системе;
- медицинскую карту пациента;
- доступы к медицинским картам;
- семейные связи;
- согласия на обработку данных.

Ключевое решение: **медицинские данные не должны быть напрямую привязаны к `user_id`**.

---

## Decision

Вводим две основные сущности:

- `users` — аккаунты для входа в систему;
- `medical_profiles` — медицинские карты пациентов.

Все медицинские данные привязываются к:

```sql
medical_profile_id
```

а не к:

```sql
user_id
```

Доступ пользователя к медицинской карте управляется через отдельную таблицу:

```sql
medical_profile_access
```

---

# Core Tables

## `users`

Аккаунт пользователя в системе.


| field          | type                    | note                    |
| -------------- | ----------------------- | ----------------------- |
| `id`           | uuid PK                 | внутренний id           |
| `auth_user_id` | uuid unique             | Supabase Auth           |
| `telegram_id`  | bigint unique nullable  | Telegram Mini App / bot |
| `email`        | varchar unique nullable | email пользователя      |
| `username`     | varchar nullable        | имя/ник                 |
| `created_at`   | timestamptz             | дата создания           |
| `updated_at`   | timestamptz             | дата обновления         |


---

## `medical_profiles`

Медицинская карта пациента.


| field                     | type             | note                                 |
| ------------------------- | ---------------- | ------------------------------------ |
| `id`                      | uuid PK          | id медицинского профиля              |
| `full_name`               | varchar          | имя пациента                         |
| `date_of_birth`           | date nullable    | дата рождения                        |
| `sex_at_birth`            | varchar          | `male / female / intersex / unknown` |
| `gender`                  | varchar nullable | опционально                          |
| `blood_type`              | varchar          | `O / A / B / AB / unknown`           |
| `rh_factor`               | varchar          | `positive / negative / unknown`      |
| `height_cm`               | numeric nullable | рост                                 |
| `weight_kg`               | numeric nullable | текущий вес                          |
| `emergency_contact_name`  | varchar nullable | экстренный контакт                   |
| `emergency_contact_phone` | varchar nullable | телефон                              |
| `emergency_notes`         | text nullable    | важные заметки                       |
| `created_at`              | timestamptz      | дата создания                        |
| `updated_at`              | timestamptz      | дата обновления                      |


---

## `medical_profile_access`

Кто имеет доступ к какой медицинской карте.


| field                | type                 | note                                                    |
| -------------------- | -------------------- | ------------------------------------------------------- |
| `id`                 | uuid PK              | id доступа                                              |
| `medical_profile_id` | uuid FK              | → `medical_profiles.id`                                 |
| `user_id`            | uuid FK              | → `users.id`                                            |
| `role`               | varchar              | `owner / parent / caregiver / doctor / viewer / editor` |
| `permissions`        | jsonb                | права: read/write/share/export/emergency                |
| `granted_by`         | uuid nullable        | кто выдал доступ                                        |
| `granted_at`         | timestamptz          | когда доступ выдан                                      |
| `revoked_at`         | timestamptz nullable | когда доступ отозван                                    |
| `created_at`         | timestamptz          | дата создания                                           |
| `updated_at`         | timestamptz          | дата обновления                                         |


Пример `permissions`:

```json
{
  "read": true,
  "write": true,
  "share": false,
  "export": true,
  "emergency": false
}
```

---

## `user_preferences`

Настройки конкретного аккаунта.


| field                   | type        | note                  |
| ----------------------- | ----------- | --------------------- |
| `id`                    | uuid PK     | id настроек           |
| `user_id`               | uuid FK     | → `users.id`          |
| `language`              | varchar     | язык интерфейса       |
| `timezone`              | varchar     | таймзона              |
| `units`                 | varchar     | `metric / imperial`   |
| `reminder_settings`     | jsonb       | настройки напоминаний |
| `notification_settings` | jsonb       | настройки уведомлений |
| `created_at`            | timestamptz | дата создания         |
| `updated_at`            | timestamptz | дата обновления       |


---

## `data_consents`

История согласий пользователя.


| field          | type                 | note             |
| -------------- | -------------------- | ---------------- |
| `id`           | uuid PK              | id согласия      |
| `user_id`      | uuid FK              | → `users.id`     |
| `consent_type` | varchar              | тип согласия     |
| `granted`      | boolean              | согласие активно |
| `granted_at`   | timestamptz          | когда выдано     |
| `revoked_at`   | timestamptz nullable | когда отозвано   |
| `created_at`   | timestamptz          | дата создания    |
| `updated_at`   | timestamptz          | дата обновления  |


Примеры `consent_type`:

- `medical_data`
- `ai_analysis`
- `family_linking`
- `doctor_sharing`
- `notifications`

---

# Family Tables

## `relatives`

Семейные связи пациента.

Важно: эта таблица описывает **родство**, а не права доступа.


| field                  | type             | note                                                  |
| ---------------------- | ---------------- | ----------------------------------------------------- |
| `id`                   | uuid PK          | id связи                                              |
| `medical_profile_id`   | uuid FK          | чей профиль                                           |
| `related_profile_id`   | uuid FK nullable | профиль родственника, если есть в системе             |
| `relation_type`        | varchar          | `mother / father / child / sibling / partner / other` |
| `display_name`         | varchar          | имя родственника                                      |
| `is_connected_account` | boolean          | есть ли профиль в системе                             |
| `created_at`           | timestamptz      | дата создания                                         |
| `updated_at`           | timestamptz      | дата обновления                                       |


---

## `family_medical_history`

Наследственный / семейный анамнез.


| field                | type             | note                          |
| -------------------- | ---------------- | ----------------------------- |
| `id`                 | uuid PK          | id записи                     |
| `medical_profile_id` | uuid FK          | чей анамнез                   |
| `relative_id`        | uuid FK          | родственник                   |
| `condition_name`     | varchar          | заболевание                   |
| `age_at_diagnosis`   | integer nullable | возраст диагноза              |
| `status`             | varchar          | `active / resolved / unknown` |
| `notes`              | text nullable    | заметки                       |
| `created_at`         | timestamptz      | дата создания                 |
| `updated_at`         | timestamptz      | дата обновления               |


---

# Medical Data Ownership Rule

Все медицинские сущности должны ссылаться на:

```sql
medical_profile_id
```

Примеры таблиц:


| table                 | owner key            |
| --------------------- | -------------------- |
| `conditions`          | `medical_profile_id` |
| `allergies`           | `medical_profile_id` |
| `medications`         | `medical_profile_id` |
| `surgeries`           | `medical_profile_id` |
| `vaccinations`        | `medical_profile_id` |
| `events`              | `medical_profile_id` |
| `documents`           | `medical_profile_id` |
| `measurements`        | `medical_profile_id` |
| `health_cases`        | `medical_profile_id` |
| `observations`        | `medical_profile_id` |
| `lab_results`         | `medical_profile_id` |
| `patient_facts`       | `medical_profile_id` |
| `agent_conversations` | `medical_profile_id` |
| `export_jobs`         | `medical_profile_id` |


---

# Design Decisions

## 1. Why `users` and `medical_profiles` are separate

`users` — это аккаунт для входа.

`medical_profiles` — это медицинская карта пациента.

Они разделены, потому что один аккаунт может управлять несколькими медицинскими профилями:

- своим;
- ребёнка;
- родителя;
- партнёра;
- другого родственника.

---

## 2. Why medical data uses `medical_profile_id`

Медицинские данные принадлежат пациенту, а не аккаунту.

Поэтому нельзя хранить так:

```sql
conditions.user_id
```

Правильно:

```sql
conditions.medical_profile_id
```

Это позволяет передавать доступ к профилю без миграции медицинских данных.

---

## 3. Why access is separated into `medical_profile_access`

Доступ — это отдельная бизнес-сущность.

Она позволяет:

- дать доступ врачу;
- дать доступ родителю;
- дать только просмотр;
- дать временный доступ;
- отозвать доступ;
- не менять владельца медицинской карты.

---

## 4. Why `relatives` is separate from `medical_profile_access`

Родство и доступ — разные вещи.

Например:

- мать может быть указана как родственник, но не иметь аккаунта;
- врач может иметь доступ к профилю, но не быть родственником;
- родственник может быть в семейной истории, но не иметь доступа к данным.

Поэтому:

```sql
relatives
```

отвечает за семейные связи,

а:

```sql
medical_profile_access
```

отвечает за права доступа.

---

# Consequences

## Pros

- модель готова к family profiles;
- можно добавлять врачей и caregivers;
- медицинские данные не зависят от аккаунта;
- проще делать RLS в Supabase;
- проще экспортировать карту пациента;
- проще реализовать sharing;
- легче масштабировать систему.

## Cons

- больше таблиц;
- доступы сложнее, чем простой `user_id`;
- нужно аккуратно писать RLS policies;
- в запросах почти всегда нужен join через `medical_profile_access`.

---

# Final Rule

Вся медицинская информация принадлежит не пользователю, а медицинскому профилю.

```sql
users → medical_profile_access → medical_profiles → medical data
```

