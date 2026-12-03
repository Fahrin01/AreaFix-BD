import { Inbox } from "lucide-react";

export default function EmptyState({ title = "Nothing here yet", message, icon: Icon = Inbox }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 text-slate-500">
      <Icon className="w-10 h-10 mb-3 text-slate-300" />
      <h3 className="font-semibold text-slate-700">{title}</h3>
      {message && <p className="text-sm mt-1 max-w-sm">{message}</p>}
    </div>
  );
}
