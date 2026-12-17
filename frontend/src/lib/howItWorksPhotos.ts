import type { PhotoFiles } from "@/components/public/Photo";
import signUp640 from "@/assets/how-it-works/sign-up-640.webp";
import signUp1200 from "@/assets/how-it-works/sign-up-1200.webp";
import browse640 from "@/assets/how-it-works/browse-640.webp";
import browse1200 from "@/assets/how-it-works/browse-1200.webp";
import pay640 from "@/assets/how-it-works/pay-640.webp";
import pay1200 from "@/assets/how-it-works/pay-1200.webp";
import deliver640 from "@/assets/how-it-works/deliver-640.webp";
import deliver1200 from "@/assets/how-it-works/deliver-1200.webp";
import hero1280 from "@/assets/how-it-works/hero-1280.webp";
import hero1920 from "@/assets/how-it-works/hero-1920.webp";
import hero2560 from "@/assets/how-it-works/hero-2560.webp";
import heroPhone from "@/assets/how-it-works/hero-phone.webp";
import hall1280 from "@/assets/how-it-works/hall-1280.webp";
import hall1920 from "@/assets/how-it-works/hall-1920.webp";
import owner640 from "@/assets/how-it-works/owner-640.webp";
import owner1280 from "@/assets/how-it-works/owner-1280.webp";

// To change a photo, replace its files and its preview (a 32px wide blurred WebP).

export const ORDER_HERO: PhotoFiles = {
  wide: [hero1280, hero1920, hero2560],
  phone: heroPhone,
  preview:
    "data:image/webp;base64,UklGRpQAAABXRUJQVlA4IIgAAACwBACdASogABIAPu1kp02ppaOiMBgMATAdiUAToACGbwI8yhSwU42AzhxQMQAAAPP7xit0sqsdYvJP1JkKnCLQCRDZ7SCEz+VFe9OTgY+yfsOmvFEVDHHt1ImhblRMk6O3qmDt6g0BwaVDlct5LjImdYThWAwXVZJhAwnrdhcutBsiZgI3hYAA",
};

export const SIGN_UP: PhotoFiles = {
  wide: [signUp640, signUp1200],
  preview:
    "data:image/webp;base64,UklGRrAAAABXRUJQVlA4IKQAAADQBACdASogABUAPu1srVEppaQiqAqpMB2JQBTigbyvY39U3mhznJ9ZNoB529JMAAD+d1CQYxqlIaaQQLwpvO780QC/SsTg9rGRjxEKxn79N3bTOyQTjT7CVWB8vO1za7d+iF3rO2pFJCSDwi9yHmILMr0ZzRc5mD6L8IWO0cQpuSSakgNxu+aWCqvNkyGw7zFX8O7JMG3MLrX11EzGeqywZawAAA==",
};

export const BROWSE: PhotoFiles = {
  wide: [browse640, browse1200],
  preview:
    "data:image/webp;base64,UklGRtwAAABXRUJQVlA4INAAAABwBQCdASogABUAPu1gqk2ppaQiMBgMATAdiWIAnTMku9wOgQV8dM9iRcsz/2hPeH6zz5NIAP7R6UUbMiMqtUbgFCDy8NJBCD5nuQBOBHhFM3zPl7NExsiJhZCcq11CuB1Dc6feav4+WN6ZmD/RlTODXJrsptJOMZTpzmQ6+7pCWgXrcfn9KfzsimR8cc7EaZAvfxABSpyY5ee7rhkab051znwYzvG9c0+xjZDWzzGnb98z6/rmblx4/DSaO85Ndi98BJW6UXjSTOEPTcqKMAAA",
};

export const PAY: PhotoFiles = {
  wide: [pay640, pay1200],
  preview:
    "data:image/webp;base64,UklGRsgAAABXRUJQVlA4ILwAAABwBQCdASogABUAPu1iqE2ppaOiMAgBMB2JZgCdIA/Cm3kMBcZqcwe8dpt3Y00j5jir2f84AP7s2oFhDCRHkI89HJRCWog2XSoMZp2YOxHfiHtYSj8Y8pzru1XR57o5z1uKmF2SInzkDh0asUKy1MvGSkaN5M9gUN+lKdtI4N3qR2dgEBx219eplu85W2JARbmjGXdINntfYR6E+gYTp3/hXaOYJjsRT1me5v1sJaTgxDLsGcRZjZ75za4AAA==",
};

export const DELIVER: PhotoFiles = {
  wide: [deliver640, deliver1200],
  preview:
    "data:image/webp;base64,UklGRrwAAABXRUJQVlA4ILAAAABQBQCdASogABUAPu1iqU2ppaOiMAgBMB2JYwCdG1/AKgOaisJ+X+s0mfWUWx07xYvymQAA/qM0dogH3tjE26Ypfma6aFNPlYhNxrCpI2B85QHPkWdKr7tSTKXN9tQAYMzlQ0Q2bJMr/iVbHlsCoA+NWehW8cpayH+YopWMdNC7OKciQRGDSG/6wlgWTAMQlBCGi7W4Eo1qhRSLT+WMM3BevkEOCfHrQrHVOzCcF/UAAA==",
};

export const HALL: PhotoFiles = {
  wide: [hall1280, hall1920],
  preview:
    "data:image/webp;base64,UklGRnIAAABXRUJQVlA4IGYAAADwAwCdASogAAsAPu1iqk2ppaQiMAgBMB2JQBbZBDnF9KF89bdY3vkAAN5a7oGPH8cQC31AQPhDDqKUo3V+zcgTzqrj9GeLhdRtvxRd2XfSVZwhUfIGYw7vHd4DwuR1vglxUyseQAA=",
};

export const OWNER: PhotoFiles = {
  wide: [owner640, owner1280],
  preview:
    "data:image/webp;base64,UklGRrQAAABXRUJQVlA4IKgAAABwBQCdASogABYAPu1mq1AppSOisBgIATAdiWMAygAu2Mjua2KhdMIP9rSECjCIdqqTZFXgAP625o7PBh2gpaX3O0eb5REg/CjJFowxJpe3TOe1s9cSd+hYSPvX9H4XZBXN4E7hTUurnXucl/1lHpCURgqbaav1q2J6uG/cIBDTzqS6j6lrXHbT+ZmuB0gjiJ6joYbrj/vfhGwfQYIPXPbCKthZXasAAAA=",
};
