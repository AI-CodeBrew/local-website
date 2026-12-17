import type { PhotoFiles } from "@/components/public/Photo";
import port1280 from "@/assets/sourcing/port-1280.webp";
import port1920 from "@/assets/sourcing/port-1920.webp";
import port2560 from "@/assets/sourcing/port-2560.webp";
import portPhone from "@/assets/sourcing/port-phone.webp";
import warehouse1280 from "@/assets/sourcing/warehouse-1280.webp";
import warehouse1920 from "@/assets/sourcing/warehouse-1920.webp";
import warehousePhone from "@/assets/sourcing/warehouse-phone.webp";
import yiwu640 from "@/assets/sourcing/yiwu-640.webp";
import yiwu1200 from "@/assets/sourcing/yiwu-1200.webp";
import guangzhou640 from "@/assets/sourcing/guangzhou-640.webp";
import guangzhou1200 from "@/assets/sourcing/guangzhou-1200.webp";
import shenzhen640 from "@/assets/sourcing/shenzhen-640.webp";
import shenzhen1200 from "@/assets/sourcing/shenzhen-1200.webp";

// To change a photo, replace its files and its preview (a 32px wide blurred WebP).

export const PORT: PhotoFiles = {
  wide: [port1280, port1920, port2560],
  phone: portPhone,
  preview:
    "data:image/webp;base64,UklGRqIAAABXRUJQVlA4IJYAAABQBQCdASogABQAPt1apU2opSOiN/qoARAbiWIAnSDvxAAFH8Ts89cQz1hxSWOz7hkjewAA+LYAiumadLuFc72XMJGW+rlcrum9Hdrk6tPZIgi1nzG1sVIRzItb/oDj1PxrTH7TiU00AuFmViMc23TgIhJ5u9drHIN3gWBPwNOOtjSORhXVb3zMcoCCQiQA4MdAt3gBAAA=",
};

export const WAREHOUSE: PhotoFiles = {
  wide: [warehouse1280, warehouse1920],
  phone: warehousePhone,
  preview:
    "data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAACwBACdASogABEAPu1qq08ppiOiMBgIATAdiWMAnTNVwW7UUyxcVS+Hg7W6z1zAAP68nFIPcIUdHXiz3VQwRkjN6tA1NjYPrfNbI9gSqKDdX/eDL9RGEQAoO7c1EyxOcKkEykdpV+sS2HWRbMNIU7RbMtpVCKpIlcfL+SNREqGxaAAA",
};

export const YIWU: PhotoFiles = {
  wide: [yiwu640, yiwu1200],
  preview:
    "data:image/webp;base64,UklGRqoAAABXRUJQVlA4IJ4AAABQBQCdASogABUAPu1mqE2ppiQiMBgMATAdiWwAsR9VxMvp0fa7Pz7y/9zF0rtV74LjwQAA92LekcMiFz4NLTqAeed8kzp5H+5/OJfQ6reCHVvYfexFsM9vR7ij/ik9331DQF6ysEgbTn2Xb3N+fyl+4m25xjA7MLEoXcGVXGz/7i8pw/Ygzkv5MM/OYz4yyUdtZJOTsbx0GBZAAiWAAA==",
};

export const GUANGZHOU: PhotoFiles = {
  wide: [guangzhou640, guangzhou1200],
  preview:
    "data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAAAQBQCdASogABUAPu1wsFKppiSiqAgBMB2JYgC06AkmEyV/MxXwg8bq/VDtH8n4kEI4APesatBcSputf7fvFQPvb8L8m+2SfsQp5FFeL3lC+BMOjmd36zmiXAxxP088TRgikOSkVfbGQfL9IpgDcVQEEI6gkTJObrjLW32/yWVlTEwA",
};

export const SHENZHEN: PhotoFiles = {
  wide: [shenzhen640, shenzhen1200],
  preview:
    "data:image/webp;base64,UklGRqgAAABXRUJQVlA4IJwAAADQBQCdASogABUAPu1orE8ppiQiMBgIATAdiUAW9waL2fie0Hk+Erb8HWg9FfIGKPPwU/2aqg0AAP7kTK2zaQHpxV6ATvQzIcwcoKGsOe/YidA/3rNZ2P21fyUstfUP4mYyLZFK98XdVhp8An/hhLBzIC691E19taqX/b7SfyJ8sIrZfTiMgj3UMjg4PNiX9vhh2efi6RS+qhboAAA=",
};
