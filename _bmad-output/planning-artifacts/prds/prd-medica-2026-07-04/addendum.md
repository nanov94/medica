# Addendum: PRD Medica

## 1) Extracted Market Context (2024-2026 snapshot)

Релевантные классы аналогов: PHR-решения, symptom trackers, patient timeline products, AI symptom assistants.

Ключевые наблюдения:
- Рынок подтверждает ценность "организованной медицинской памяти" больше, чем обещаний "AI-диагностики".
- Интеграции с EHR/клиниками - сильный moat, но не обязательный day-1 слой для MVP.
- Удержание в health-tracking продуктах сильнее там, где есть регулярный ежедневный ритуал и мгновенная микро-польза.
- Safety и legal boundaries должны быть встроены в продуктовую логику, а не добавлены постфактум.

## 2) Concern map for downstream architecture

Для `bmad-architecture` требуется проработать:
- границы PHI/PII и минимизацию хранимых данных;
- политику доступа к медицинским артефактам;
- storage lifecycle (загрузка, извлечение, подтверждение, архивирование/удаление);
- audit trail для пользовательских действий и AI-ответов;
- safety policy engine для red-flag маршрутизации.

## 3) Notes on requirement boundaries

В PRD сохранен принцип capability-first (что и зачем), а детали реализации (конкретные сервисы, схемы таблиц, очереди, OCR пайплайн, AI orchestration) намеренно отложены в архитектурный этап.
