import { LLMS_TXT, plainTextResponse } from "@/lib/llms";

export function GET() {
  return plainTextResponse(LLMS_TXT);
}
