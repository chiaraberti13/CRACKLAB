/** Strings of the shared shell controls, in both product languages. Language names are autonyms in both UIs. */
export type Lang = 'it' | 'en';

export interface ShellMessages {
  themeLabel: string;
  themeLight: string;
  themeDark: string;
  languageLabel: string;
  languageIt: string;
  languageEn: string;
  menuOpen: string;
  menuClose: string;
  menuTitle: string;
  navigation: string;
  skipToContent: string;
  close: string;
}

export const shellMessages: Record<Lang, ShellMessages> = {
  it: {
    themeLabel: 'Tema',
    themeLight: 'Modalità chiara',
    themeDark: 'Modalità scura',
    languageLabel: 'Lingua',
    languageIt: 'Italiano',
    languageEn: 'English',
    menuOpen: 'Apri il menu',
    menuClose: 'Chiudi il menu',
    menuTitle: 'Menu',
    navigation: 'Navigazione principale',
    skipToContent: 'Vai al contenuto',
    close: 'Chiudi',
  },
  en: {
    themeLabel: 'Theme',
    themeLight: 'Light mode',
    themeDark: 'Dark mode',
    languageLabel: 'Language',
    languageIt: 'Italiano',
    languageEn: 'English',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    menuTitle: 'Menu',
    navigation: 'Main navigation',
    skipToContent: 'Skip to content',
    close: 'Close',
  },
};
