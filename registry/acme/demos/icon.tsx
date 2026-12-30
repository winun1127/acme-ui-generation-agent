import { Icon } from "@/components/acme";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Icon name="anvil" size={32} />
      <Icon name="crate" />
      <Icon name="warning" label="주의" className="text-warn" />
    </div>
  );
}
