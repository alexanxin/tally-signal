// One bare address only. Characters that mean something in an address list
// (<> () [] , ; : " \) are refused, so "x<victim@host>" can't pose as a new address.
const EMAIL_REGEX = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export function isEmail(value: string): boolean {
  return value.length <= 254 && EMAIL_REGEX.test(value);
}
