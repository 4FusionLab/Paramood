"""Messages that Paramood displays in Fusion's native interface."""

_TRANSLATIONS = {
    'en': {},
    'ru': {
        'Paramood-Cleanup': 'Paramood — Очистка',
        'Open the Paramood parameter palette': 'Открыть палитру параметров Paramood',
        'Apply Paramood Parameter': 'Применить параметр Paramood',
        'The parameter or variants changed. Refresh and try again.': (
            'Параметр или варианты изменились. Обновите данные и повторите попытку.'
        ),
        'The command ended and the parameter preview changed. Refresh and try again.': (
            'Команда завершилась, и предпросмотр параметра изменился. '
            'Обновите данные и повторите попытку.'
        ),
        'Unexpected error during parameter creation. The transaction was aborted.': (
            'При создании параметра произошла непредвиденная ошибка. Операция отменена.'
        ),
    },
    'de': {
        'Paramood-Cleanup': 'Paramood – Bereinigung',
        'Open the Paramood parameter palette': 'Die Parameterpalette von Paramood öffnen',
        'Apply Paramood Parameter': 'Paramood-Parameter anwenden',
        'The parameter or variants changed. Refresh and try again.': (
            'Der Parameter oder die Varianten wurden geändert. '
            'Aktualisieren Sie die Daten und versuchen Sie es erneut.'
        ),
        'The command ended and the parameter preview changed. Refresh and try again.': (
            'Der Befehl wurde beendet und die Parametervorschau hat sich geändert. '
            'Aktualisieren Sie die Daten und versuchen Sie es erneut.'
        ),
        'Unexpected error during parameter creation. The transaction was aborted.': (
            'Beim Erstellen des Parameters ist ein unerwarteter Fehler aufgetreten. '
            'Der Vorgang wurde abgebrochen.'
        ),
    },
    'fr': {
        'Paramood-Cleanup': 'Paramood – Nettoyage',
        'Open the Paramood parameter palette': 'Ouvrir la palette de paramètres de Paramood',
        'Apply Paramood Parameter': 'Appliquer le paramètre Paramood',
        'The parameter or variants changed. Refresh and try again.': (
            'Le paramètre ou les variantes ont changé. Actualisez les données, puis réessayez.'
        ),
        'The command ended and the parameter preview changed. Refresh and try again.': (
            'La commande est terminée et l’aperçu du paramètre a changé. '
            'Actualisez les données, puis réessayez.'
        ),
        'Unexpected error during parameter creation. The transaction was aborted.': (
            'Une erreur inattendue est survenue lors de la création du paramètre. '
            'L’opération a été annulée.'
        ),
    },
    'zh': {
        'Paramood-Cleanup': 'Paramood－清理',
        'Open the Paramood parameter palette': '打开 Paramood 参数面板',
        'Apply Paramood Parameter': '应用 Paramood 参数',
        'The parameter or variants changed. Refresh and try again.': (
            '参数或变体已更改。请刷新后重试。'
        ),
        'The command ended and the parameter preview changed. Refresh and try again.': (
            '命令已结束，参数预览已更改。请刷新后重试。'
        ),
        'Unexpected error during parameter creation. The transaction was aborted.': (
            '创建参数时发生意外错误。操作已中止。'
        ),
    },
}

NATIVE_LANGUAGES = frozenset(_TRANSLATIONS)


def native_text(language, message):
    return _TRANSLATIONS[language].get(message, message)
