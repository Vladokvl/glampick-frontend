# Головний план панелі адміністратора GlamPick (Host Admin Panel)

Цей документ є майстер-планом для B2B-дашборду (панелі адміністратора) платформи GlamPick. GlamPick — це SaaS-рішення для власників українських глемпінгів, котеджів та відпочинкових комплексів, що дозволяє їм керувати своїм бізнесом, бронюваннями, ціноутворенням та платежами.

---

## 1. Філософія UX та принципи дизайну

Для забезпечення найкращого користувацького досвіду (UX) власників комплексів ми дотримуємося наступних принципів:

- **Прогресивне розкриття інформації (Progressive disclosure):** Ми не перевантажуємо хостів усіма налаштуваннями одразу. Складні опції приховані за кнопками "Додатково" або в окремих вкладках/модальних вікнах.
- **Цільова навігація (Task-oriented navigation):** Вкладки названі відповідно до дій або об'єктів, якими хост реально керує (наприклад, "Будиночки", а не "Одиниці розміщення").
- **Мобільна адаптивність (Mobile-first responsive):** Бічна панель згортається на мобільних пристроях у "гамбургер-меню". Більшість хостів можуть перевіряти замовлення з телефону, тому інтерфейс має бути зручним на будь-якому екрані.
- **Послідовні патерни дій (Consistent action patterns):**
  - *Створення* нових сутностей — завжди через модальні вікна.
  - *Редагування* — безпосередньо у списку (inline) або через модальні вікна.
  - *Видалення* — обов'язково супроводжується модальним вікном підтвердження (Delete Confirm).
- **Візуальний зворотний зв'язок (Visual feedback):** Використання спливаючих сповіщень (toast-notifications) через бібліотеку `sonner` для успішних дій та помилок. Скелетні завантажувачі (skeleton loaders) під час очікування даних. Порожні стани (empty states) мають бути інформативними і містити кнопку "Створити".
- **Обмеження за тарифом (Feature gating):** Функціонал чітко розмежований залежно від рівня підписки (FREE / STANDARD / EXTENDED). Недоступні функції відображаються з іконкою замка (lock) та пропозицією оновити тарифний план.

---

## 2. Структура бічної панелі (Sidebar Navigation Structure)

Нижче наведено вкладки бічної панелі в порядку їхнього відображення:

1. **Огляд**
   - **Іконка:** `LayoutDashboard` (lucide-react)
   - **Маршрут:** `/dashboard`
   - **Опис:** Загальна аналітика з реальними метриками з API (кількість бронювань, дохід, популярні послуги).
   - **Детальний план:** [01-overview.md](./tabs/01-overview.md)

2. **Мій комплекс**
   - **Іконка:** `MapPin` (lucide-react)
   - **Маршрут:** `/dashboard/location`
   - **Опис:** Профіль комплексу: назва, адреса, галерея зображень, графік роботи, перемикач публікації локації.
   - **Детальний план:** [02-location.md](./tabs/02-location.md)

3. **Будиночки**
   - **Іконка:** `Home` (lucide-react)
   - **Маршрут:** `/dashboard/accommodations`
   - **Опис:** Управління котеджами, глемпами чи куполами (CRUD), налаштування базової ціни, місткості та завантаження фотографій.
   - **Детальний план:** [03-accommodations.md](./tabs/03-accommodations.md)

4. **Послуги та чани**
   - **Іконка:** `Sparkles` (lucide-react)
   - **Маршрут:** `/dashboard/services`
   - **Опис:** Управління чанами, саунами, масажем, барбекю та іншими послугами з їхніми опціями та буферним часом.
   - **Детальний план:** [04-services.md](./tabs/04-services.md)

5. **Замовлення**
   - **Іконка:** `ClipboardList` (lucide-react)
   - **Маршрут:** `/dashboard/orders`
   - **Опис:** Керування всіма бронюваннями: фільтрація, підтвердження, скасування, маркування як оплачене, додавання послуг.
   - **Детальний план:** [05-orders.md](./tabs/05-orders.md)

6. **Календар**
   - **Іконка:** `CalendarDays` (lucide-react)
   - **Маршрут:** `/dashboard/calendar`
   - **Опис:** Візуальний календар доступності для всіх будиночків та послуг, блокування дат (blackout dates) для ремонту чи особистих потреб.
   - **Детальний план:** [06-calendar.md](./tabs/06-calendar.md)

7. **Ціноутворення**
   - **Іконка:** `CircleDollarSign` (lucide-react)
   - **Маршрут:** `/dashboard/pricing`
   - **Опис:** Створення шаблонів цін, сезонних тарифів, правил знижок (LENGTH_OF_STAY, EARLY_BIRD, LAST_MINUTE).
   - **Детальний план:** [07-pricing.md](./tabs/07-pricing.md)

8. **Налаштування**
   - **Іконка:** `Settings` (lucide-react)
   - **Маршрут:** `/dashboard/settings`
   - **Опис:** Правила бронювання (checkout policies), інтеграція з Monobank ФОП, спільні ресурси (shared assets) та загальні налаштування акаунта.
   - **Детальний план:** [08-settings.md](./tabs/08-settings.md)

9. **Підписка та білінг**
   - **Іконка:** `CreditCard` (lucide-react)
   - **Маршрут:** `/dashboard/billing`
   - **Опис:** Керування SaaS-підпискою платформи, підвищення тарифу, перегляд рахунків та історії оплат.
   - **Детальний план:** [09-billing.md](./tabs/09-billing.md)

---

## 3. Реєстр модальних вікон (Modal Windows Registry)

Усі модальні вікна, що будуть використовуватися в панелі адміністратора:

1. **CreateLocationModal**
   - **Де викликається:** Вкладка "Мій комплекс" (при первинному налаштуванні або створенні додаткової локації).
   - **План:** [./modals/CreateLocationModal.md](./modals/CreateLocationModal.md)

2. **CreateAccommodationModal**
   - **Де викликається:** Вкладка "Будиночки", кнопка "+ Додати будиночок".
   - **План:** [./modals/CreateAccommodationModal.md](./modals/CreateAccommodationModal.md)

3. **EditAccommodationModal**
   - **Де викликається:** Вкладка "Будиночки", кнопка редагування на картці будиночка.
   - **План:** [./modals/EditAccommodationModal.md](./modals/EditAccommodationModal.md)

4. **DeleteConfirmModal**
   - **Де викликається:** Універсальне модальне вікно для будь-якої дії видалення (з усіх вкладок).
   - **План:** [./modals/DeleteConfirmModal.md](./modals/DeleteConfirmModal.md)

5. **CreateServiceModal**
   - **Де викликається:** Вкладка "Послуги", кнопка "+ Додати послугу".
   - **План:** [./modals/CreateServiceModal.md](./modals/CreateServiceModal.md)

6. **EditServiceModal**
   - **Де викликається:** Вкладка "Послуги", кнопка редагування послуги.
   - **План:** [./modals/EditServiceModal.md](./modals/EditServiceModal.md)

7. **CreateServiceOptionModal**
   - **Де викликається:** Вкладка "Послуги", всередині картки послуги, кнопка "+ Опція".
   - **План:** [./modals/CreateServiceOptionModal.md](./modals/CreateServiceOptionModal.md)

8. **LinkServiceToAccommodationModal**
   - **Де викликається:** Вкладка "Будиночки", кнопка для прив'язки додаткової послуги до котеджу.
   - **План:** [./modals/LinkServiceToAccommodationModal.md](./modals/LinkServiceToAccommodationModal.md)

9. **OrderDetailModal**
   - **Де викликається:** Вкладка "Замовлення", клік по рядку замовлення.
   - **План:** [./modals/OrderDetailModal.md](./modals/OrderDetailModal.md)

10. **AddServiceItemModal**
    - **Де викликається:** Всередині `OrderDetailModal`, кнопка "Додати послугу на місці".
    - **План:** [./modals/AddServiceItemModal.md](./modals/AddServiceItemModal.md)

11. **CreateBlackoutModal**
    - **Де викликається:** Вкладка "Календар", кнопка "Заблокувати дати".
    - **План:** [./modals/CreateBlackoutModal.md](./modals/CreateBlackoutModal.md)

12. **CreateSeasonalRateModal**
    - **Де викликається:** Вкладка "Ціноутворення".
    - **План:** [./modals/CreateSeasonalRateModal.md](./modals/CreateSeasonalRateModal.md)

13. **CreateDiscountRuleModal**
    - **Де викликається:** Вкладка "Ціноутворення".
    - **План:** [./modals/CreateDiscountRuleModal.md](./modals/CreateDiscountRuleModal.md)

14. **CreatePricingTemplateModal**
    - **Де викликається:** Вкладка "Ціноутворення".
    - **План:** [./modals/CreatePricingTemplateModal.md](./modals/CreatePricingTemplateModal.md)

15. **CreateSharedAssetModal**
    - **Де викликається:** Вкладка "Налаштування".
    - **План:** [./modals/CreateSharedAssetModal.md](./modals/CreateSharedAssetModal.md)

16. **SubscriptionCheckoutModal**
    - **Де викликається:** Вкладка "Підписка", кнопка підвищення тарифу.
    - **План:** [./modals/SubscriptionCheckoutModal.md](./modals/SubscriptionCheckoutModal.md)

17. **UploadImagesModal**
    - **Де викликається:** Багаторазове використання у формах локацій, будиночків та послуг для масового завантаження фото.
    - **План:** [./modals/UploadImagesModal.md](./modals/UploadImagesModal.md)

---

## 4. Карта інтеграції API (API Integration Map)

Усі запити виконуються в контексті автентифікованого користувача з роллю HOST. 

* **Огляд (`/dashboard`)**
  - `GET /api/locations/{locationId}/analytics/overview` — Отримання загальних метрик (дохід, кількість бронювань).
  - `GET /api/locations/{locationId}/analytics/popular-services` — Статистика за послугами.
* **Мій комплекс (`/dashboard/location`)**
  - `GET /api/locations/{locationId}` — Отримання даних про комплекс.
  - `PUT /api/locations/{locationId}` — Оновлення інформації (назва, адреса, години).
  - `PATCH /api/locations/{locationId}/publish` — Зміна статусу публікації.
* **Будиночки (`/dashboard/accommodations`)**
  - `GET /api/locations/{locationId}/accommodations` — Список будиночків.
  - `POST /api/locations/{locationId}/accommodations` — Створення будиночка.
  - `PUT /api/accommodations/{accommodationId}` — Редагування будиночка.
  - `DELETE /api/accommodations/{accommodationId}` — Видалення будиночка.
* **Послуги та чани (`/dashboard/services`)**
  - `GET /api/locations/{locationId}/services` — Отримання списку послуг.
  - `POST /api/locations/{locationId}/services` — Створення послуги.
  - `PUT /api/services/{serviceId}` — Редагування послуги.
  - `DELETE /api/services/{serviceId}` — Видалення послуги.
  - `POST /api/services/{serviceId}/options` — Додавання опцій.
* **Замовлення (`/dashboard/orders`)**
  - `GET /api/locations/{locationId}/orders` — Отримання замовлень з можливістю фільтрації.
  - `GET /api/orders/{orderId}` — Деталі конкретного замовлення.
  - `PATCH /api/orders/{orderId}/status` — Зміна статусу замовлення (CONFIRM, CANCEL, MARK_PAID).
  - `POST /api/orders/{orderId}/items` — Додавання послуги до існуючого замовлення.
* **Календар (`/dashboard/calendar`)**
  - `GET /api/locations/{locationId}/availability` — Отримання доступності за діапазоном дат.
  - `GET /api/locations/{locationId}/blackouts` — Отримання заблокованих дат.
  - `POST /api/locations/{locationId}/blackouts` — Створення нового блокування.
* **Ціноутворення (`/dashboard/pricing`)**
  - `GET /api/locations/{locationId}/pricing-templates` — Список шаблонів цін.
  - `POST /api/locations/{locationId}/pricing-templates` — Створення шаблону.
  - `GET /api/locations/{locationId}/seasonal-rates` — Список сезонних тарифів.
  - `POST /api/locations/{locationId}/seasonal-rates` — Додавання сезонного тарифу.
  - `GET /api/locations/{locationId}/discount-rules` — Правила знижок.
  - `POST /api/locations/{locationId}/discount-rules` — Створення правила знижки.
* **Налаштування (`/dashboard/settings`)**
  - `GET /api/locations/{locationId}/policies` — Отримання політик бронювання.
  - `PUT /api/locations/{locationId}/policies` — Оновлення політик.
  - `POST /api/integrations/monobank/token` — Збереження токену Monobank.
* **Підписка та білінг (`/dashboard/billing`)**
  - `GET /api/host/subscription` — Статус поточної підписки.
  - `POST /api/host/subscription/upgrade` — Ініціалізація підвищення тарифу.
  - `GET /api/host/invoices` — Історія платежів.

---

## 5. Обмеження функціоналу за підпискою (Subscription Tier Feature Gates)

Платформа GlamPick пропонує три рівні підписки, які обмежують доступ до певних функцій в адмін-панелі:

1. **FREE (Безкоштовний)**
   - Максимум 1 будиночок (котедж/глемп).
   - Базова аналітика.
   - Відсутня інтеграція з Monobank (лише оплата готівкою або на карту поза системою).
   - Немає можливості створювати погодинні послуги (чани, сауни).

2. **STANDARD (Стандартний)**
   - До 5 будиночків.
   - Підключення Monobank ФОП для автоматичних платежів на сайті.
   - Можливість створення та керування погодинними послугами (чани, сауни, масаж).
   - WebSocket з'єднання для оновлення замовлень в реальному часі.

3. **EXTENDED (Розширений)**
   - Необмежена кількість будиночків та послуг.
   - Увесь функціонал зі STANDARD.
   - Пріоритетна підтримка 24/7.
   - Кастомні опції брендування для сторінки бронювання комплексу.

Інтерфейс має чітко комунікувати ці обмеження: якщо хост на тарифі FREE намагається додати другий будиночок або підключити Monobank, він бачитиме модальне вікно пропозиції оновити підписку.

---

## 6. Динамічна прив'язка локації (Dynamic Location Association)

У попередніх версіях або прототипах ми могли використовувати хардкод ідентифікатора локації (наприклад, `demo-carpathian-relax`). У поточній архітектурі панель адміністратора **повинна динамічно розв'язувати локацію (location) хоста**.

- При монтуванні дашборду на клієнті (після авторизації) система повинна виконати запит `GET /api/locations` для поточного хоста.
- Перша повернута локація стає **активною** і її `locationId` зберігається у глобальному стані (Zustand/Context/Redux або на рівні хуків React Query).
- Усі наступні API запити, які стосуються цього хоста, використовують збережений `locationId`.
- Якщо локації немає (новий хост), користувача має бути перенаправлено на екран первинного створення комплексу (`CreateLocationModal` або окрему сторінку onboarding).

Це ключовий елемент архітектури, який дозволить у майбутньому підтримувати керування кількома локаціями одним хостом.
