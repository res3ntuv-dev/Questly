import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#FFFEF0" }}>
      <Loader2 size={40} className="animate-spin" />
    </div>
  );
}
