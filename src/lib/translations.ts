import { pl } from "./translations.pl";
import { en } from "./translations.en";

export { pl } from "./translations.pl";
export { en } from "./translations.en";

export const translations = { pl, en };

export type Translations = typeof pl;
