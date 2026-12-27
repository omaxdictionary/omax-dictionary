import { WHATSAPP_URL } from "@/components/ProfileDrawer";

test("WhatsApp contact goes to the owner's number", () => {
  expect(WHATSAPP_URL).toBe("https://wa.me/201050882183");
});
