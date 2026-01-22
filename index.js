const TelegramBot = require('node-telegram-bot-api');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const token = '8461543662:AAGsDiib9QjvH_3XG88lIHsdAQ3ilQd3VZI';

// Ваш юзернейм для связи
const ADMIN_USERNAME = '@Vynosim_musor'; // Убедитесь, что это правильный юзернейм

const bot = new TelegramBot(token, { polling: true });

// Главное меню
const mainMenu = {
    reply_markup: {
        keyboard: [
            ['Подробнее об услуге'],
            ['Оплатить подписку'],
            ['Служба поддержки']
        ],
        resize_keyboard: true,
        one_time_keyboard: false
    }
};

// Подменю "Что именно вас интересует"
const serviceDetailsMenu = {
    reply_markup: {
        keyboard: [
            ['Оплатить подписку'],
            ['Служба поддержки'],
            ['Назад в главное меню']
        ],
        resize_keyboard: true,
        one_time_keyboard: false
    }
};

// Это должно быть до нажатия кнопки старт
// Что умеет этот бот?
// Бот поможет подписаться на услугу по выносу бытового мусора

// Приветственное сообщение
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    const firstName = msg.from.first_name || 'Пользователь';

    const welcomeText = `Привет, ${firstName}!

Я бот «Вынеси мусор» — ваш помощник в регулярном выносе бытовых отходов. 
Пока что я работаю только по адресу: г. Москва, улица Люблинская, 78к3

Скорее присоединяйся!`;

    bot.sendMessage(chatId, welcomeText, mainMenu);
});

// Обработка текстовых сообщений
bot.on('message', (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;
    const userId = msg.from.id;
    const firstName = msg.from.first_name || '';
    const lastName = msg.from.last_name || '';
    const userName = msg.from.username || '';
    const fullName = `${firstName} ${lastName}`.trim() || userName || `Пользователь ${userId}`;

    // Игнорируем команду /start
    if (text === '/start') return;

    switch (text) {
        case 'Подробнее об услуге':
            const detailsText = `Привет, ${firstName} !
Я бот «Вынеси мусор» — ваш помощник в регулярном выносе бытовых отходов.
⚠️ Важно: на данный момент услуга доступна только по адресу:
 г. Москва, ул. Люблинская, 78к3.

Что мы делаем:
 ✅ Выносим бытовой мусор (строительный — не принимаем).
 ✅ Работаем ежедневно в два интервала: с 8:00 до 9:00 и с 20:00 до 21:00.
 ✅ После выноса обрабатываем помещение от запахов.
 ✅ Если пакет порвался — аккуратно всё уберём и вытрем насухо.

Стоимость подключения услуги:
 • 1 неделя — 990 ₽
 • 2 недели — 1 500 ₽
 • 1 месяц — 2 499 ₽

Правила выноса мусора для вашего удобства:

1. Пожалуйста, оставляйте пакеты с мусором у своей двери. Это позволит нашему специалисту выполнить уборку максимально оперативно, не беспокоя вас звонками в утреннее или вечернее время.

2. Уборка подтверждается, даже если мусора нет. Если услуга активна, но пакет не выставлен за дверь, день уборки считается использованным и не компенсируется. Это помогает нам планировать маршруты и сохранять график для всех клиентов.

3. Мы забираем бытовой мусор. Обращаем внимание, что вывоз строительного мусора не входит в услугу.

4. Мы позаботимся о чистоте и порядке. Если пакет случайно порвался или протёк, наш специалист не только соберёт мусор, но и обработает место: протрёт пол и использует дезодорирующий спрей. Это гарантирует чистоту в тамбуре и спокойствие ваших соседей.

5. Временные рамки. Специалист проводит уборку с 8 до 9 утра и с 20 до 21 часа вечером. Для того, чтобы ваш мусор точно вынесли – не ждите этих промежутков, выставляйте мусор за дверь заблаговременно (за пол часа/за час).

6. Безопасный доступ. Для быстрого и бесшумного выноса мусора используется ваш персональный код от двери на этаже. Это стандартный и безопасный протокол услуги, который исключает необходимость звонков и позволяет специалисту работать, не беспокоя вас.

Следите за актуальными новостями и объявлениями в нашем Telegram-канале: @eco_dvornik

Чтобы оформить заявку или задать вопрос, воспользуйтесь кнопками меню ниже`;
            bot.sendMessage(chatId, detailsText, serviceDetailsMenu);
            break;

        case 'Оплатить подписку':
            // Отправляем оферту
            try {
                // Читаем файл оферты
                const filePath = path.join(__dirname, 'Oferta.pdf');

                if (fs.existsSync(filePath)) {
                    // Отправляем файл
                    bot.sendDocument(chatId, filePath, {
                        caption: '📄 Пожалуйста, ознакомьтесь с публичной офертой'
                    }).then(() => {
                        // После отправки файла показываем кнопку согласия
                        const agreeOptions = {
                            reply_markup: {
                                inline_keyboard: [
                                    [{ text: '✅ Я согласен с офертой', callback_data: 'agree_oferta' }]
                                ]
                            }
                        };
                        bot.sendMessage(chatId, 'Для продолжения оплаты необходимо согласиться с условиями оферты:', agreeOptions);
                    }).catch(error => {
                        console.error('Ошибка отправки файла:', error);
                        bot.sendMessage(chatId, 'Извините, не удалось загрузить оферту. Пожалуйста, попробуйте позже.');
                    });
                } else {
                    bot.sendMessage(chatId, 'Файл оферты временно недоступен. Пожалуйста, обратитесь в поддержку.');
                }
            } catch (error) {
                console.error('Ошибка при работе с файлом:', error);
                bot.sendMessage(chatId, 'Произошла ошибка. Пожалуйста, обратитесь в поддержку.');
            }
            break;

        case 'Служба поддержки':
            // Создаем ссылку для перехода в чат с админом
            const adminLink = 'https://t.me/Vynosim_musor';

            // Формируем ссылку с предзаполненным сообщением
            // Используем метод, который не требует подтверждения ботом
            const preFilledMessage = encodeURIComponent('У меня есть вопрос');
            const directLink = `${adminLink}?text=${preFilledMessage}`;

            // Отправляем пользователю инструкцию
            const userMessage = `📞 Для связи со службой поддержки перейдите по ссылке:\n\n` +
                `👉 ${directLink}\n\n` +
                `❗ <b>Внимание:</b> Эта ссылка автоматически откроет чат с администратором и предзаполнит сообщение.\n\n` +
                `Если ссылка не работает, пожалуйста:\n` +
                `1. Напишите напрямую ${ADMIN_USERNAME}\n` +
                `2. Начните сообщение с фразы: "У меня есть вопрос"\n` +
                `3. Опишите вашу проблему подробно`;

            bot.sendMessage(chatId, userMessage, {
                parse_mode: 'HTML',
                reply_markup: {
                    inline_keyboard: [
                        [{ text: '📩 Написать в поддержку', url: directLink }],
                        [{ text: '⬅️ Назад', callback_data: 'back_to_main' }]
                    ]
                }
            });
            break;

        case 'Назад в главное меню':
            bot.sendMessage(chatId, 'Выберите опцию:', mainMenu);
            break;

        default:
            // Если сообщение не распознано и не является командой
            if (!msg.text.startsWith('/')) {
                bot.sendMessage(chatId, 'Используйте кнопки меню для навигации.', mainMenu);
            }
    }
});

// Обработка callback-запросов (нажатия на inline-кнопки)
bot.on('callback_query', (callbackQuery) => {
    const message = callbackQuery.message;
    const chatId = message.chat.id;
    const data = callbackQuery.data;

    const preFilledPayment = encodeURIComponent(`Сообщаю данные для подключения услуги по выносу мусора и прикладываю чек об оплате:

Адрес: Люблинская 78к3

Способ входа (оставить 1 вариант) :Звонок по домофону / Бесконтактный доступ

Для звонка по домофону: 
Подъезд:
Этаж:
Левый/правый тамбур:
Номер квартиры:


Для бесконтактной уборки:
Подъезд:
Код от домофона на улице:
Этаж:
Левый/правый тамбур:
Код от домофона на этаже:
Номер квартиры:`);

    const messageWithInfo = `https://t.me/Vynosim_musor?text=${preFilledPayment}`;


    switch (data) {
        case 'agree_oferta':
            // Пользователь согласился с офертой
            const paymentOptions = {
                reply_markup: {
                    inline_keyboard: [
                        [
                            { text: '1 неделя - 990₽', callback_data: 'week' },
                            { text: '2 недели - 1500₽', callback_data: 'two_weeks' }
                        ],
                        [
                            { text: '1 месяц - 2499₽', callback_data: 'month' }
                        ],
                        [
                            { text: 'Назад в меню', callback_data: 'back_to_main_menu' }
                        ]
                    ]
                }
            };

            bot.editMessageText('✅ Вы согласились с офертой. Теперь выберите подписку:', {
                chat_id: chatId,
                message_id: message.message_id,
                reply_markup: paymentOptions.reply_markup
            });
            break;

        case 'week':
            bot.sendMessage(chatId, '💰 <b>Оплата тарифа "1 неделя":</b>\n\n' +
                'Стоимость: 990₽\n' +
                'Срок: 1 неделя\n' +
                'Состав: ежедневная уборка мусора 2 раза в день\n\n' +
                '💳 <b>Реквизиты для оплаты:</b>\n' +
                'Банк: АО "ТБанк"\n' +
                'Счет: 40802810800008780130\n' +
                'Получатель: ИП Каламан М.А.\n' +
                'ИНН: 614111674541\n\n' +
                'Ссылка для оплаты: https://qr.nspk.ru/BD10001999BJL46886R8H9TIFKMBDV9E?type=02&bank=100000000004&sum=99000&cur=RUB&crc=DE02',
                {
                    parse_mode: 'HTML',
                    reply_markup: {
                        inline_keyboard: [
                            [{ text: '📩 Отправить чек в поддержку', url: messageWithInfo }],
                            [{ text: '⬅️ Назад к тарифам', callback_data: 'agree_oferta' }]
                        ]
                    }
                });
            break;

        case 'two_weeks':
            bot.sendMessage(chatId, '💰 <b>Оплата тарифа "2 недели":</b>\n\n' +
                'Стоимость: 1500₽\n' +
                'Срок: 2 недели\n' +
                'Состав: ежедневная уборка мусора 2 раза в день\n\n' +
                '💳 <b>Реквизиты для оплаты:</b>\n' +
                'Банк: АО "ТБанк"\n' +
                'Счет: 40802810800008780130\n' +
                'Получатель: ИП Каламан М.А.\n' +
                'ИНН: 614111674541\n\n' +
                'Ссылка для оплаты: https://qr.nspk.ru/BD10002TGRR4EN3U8SVALGAVS7TH0EJM?type=02&bank=100000000004&sum=150000&cur=RUB&crc=AFEB',
                {
                    parse_mode: 'HTML',
                    reply_markup: {
                        inline_keyboard: [
                            [{ text: '📩 Отправить чек в поддержку', url: messageWithInfo }],
                            [{ text: '⬅️ Назад к тарифам', callback_data: 'agree_oferta' }]
                        ]
                    }
                });
            break;

        case 'month':
            bot.sendMessage(chatId, '💰 <b>Оплата тарифа "1 месяц":</b>\n\n' +
                'Стоимость: 2499₽\n' +
                'Срок: 1 календарный месяц\n' +
                'Состав: ежедневная уборка мусора 2 раза в день\n\n' +
                '💳 <b>Реквизиты для оплаты:</b>\n' +
                'Банк: АО "ТБанк"\n' +
                'Счет: 40802810800008780130\n' +
                'Получатель: ИП Каламан М.А.\n' +
                'ИНН: 614111674541\n\n' +
                'Ссылка для оплаты: https://qr.nspk.ru/AD10001BK29O0S7A9S7OT7A90F4UAPO6?type=02&bank=100000000004&sum=249900&cur=RUB&crc=C883',
                {
                    parse_mode: 'HTML',
                    reply_markup: {
                        inline_keyboard: [
                            [{ text: '📩 Отправить чек в поддержку', url: messageWithInfo }],
                            [{ text: '⬅️ Назад к тарифам', callback_data: 'agree_oferta' }]
                        ]
                    }
                });
            break;

        case 'back_to_main_menu':
        case 'back_to_main':
            bot.sendMessage(chatId, 'Выберите опцию:', mainMenu);
            if (message.message_id) {
                bot.deleteMessage(chatId, message.message_id).catch(console.error);
            }
            break;
    }

    // Подтверждаем получение callback
    bot.answerCallbackQuery(callbackQuery.id);
});

// Обработка ошибок
bot.on('polling_error', (error) => {
    console.error(`Ошибка polling: ${error.code} - ${error.message}`);
});

console.log('Бот запущен и ожидает сообщений...');
console.log(`Служба поддержки: ${ADMIN_USERNAME}`);