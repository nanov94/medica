export type TelegramWindowLike = {
  Telegram?: {
    WebApp?: {
      initDataUnsafe?: {
        user?: {
          language_code?: unknown;
        };
      };
    };
  };
};

export function getTelegramLanguageCode(
  windowLike: TelegramWindowLike = window as TelegramWindowLike
): unknown {
  return windowLike.Telegram?.WebApp?.initDataUnsafe?.user?.language_code;
}
