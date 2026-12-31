import { toZip, type Files } from "./project";

export async function download(files: Files) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(await toZip(files));
  a.download = "acme-screen.zip";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
