import { LLMS_FULL_TXT, plainTextResponse } from "@/lib/llms";

export function GET() {
  return plainTextResponse(LLMS_FULL_TXT);
}
