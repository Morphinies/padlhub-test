# Padlhub Widgets

Сборщик web components для вставки виджетов в Tilda или на внешний сайт.

## Цель

Проект собирает каждый виджет в отдельную папку:

```txt
widgets-dist/
  schedule/
    padlhub-schedule-widget.css
    padlhub-schedule-widget.js
    tilda-snippet.html
```

Папку `widgets-dist` нужно залить в корень хоста. HTML из `tilda-snippet.html` вставляется в Tilda.

## Настройка

Создай `.env` по примеру `.env.example`:

```env
WIDGET_HOST_ORIGIN=https://example.com
```

Это домен, на котором будут лежать собранные файлы.

## Локальный запуск

```bash
npm install
npm run dev
```

Открыть:

```txt
http://localhost:5173/
```

Если порт занят, Vite покажет другой порт.

## Сборка

```bash
npm run build
```

Команда собирает все виджеты из `widgets.config.json`.

## Добавление виджета

1. Создать папку `src/widgets/<name>/`.
2. Добавить `web-component.tsx`.
3. Добавить запись в `widgets.config.json`:

```json
{
  "bundleName": "my-widget",
  "distName": "my-widget",
  "entry": "src/widgets/my-widget/web-component.tsx",
  "globalName": "MyWidgetBundle",
  "tagName": "my-widget"
}
```

После сборки появится:

```txt
widgets-dist/my-widget/
```
