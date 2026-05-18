import ar from './ar';
import en from './en';

const getLocale = (lang) => (lang === 'ar' ? ar : en);

export default getLocale;
