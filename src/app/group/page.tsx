import GroupForm from "@/components/GroupForm";
import MemberForm from "@/components/MemberForm";
import MemberList from "@/components/MemberList";

export default function GroupPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Group setup</h1>
        <p className="mt-2 text-slate-600">Store the organization, election wallet, and voter allowlist in localStorage for the demo MVP.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <GroupForm />
        <MemberForm />
      </div>
      <MemberList />
    </div>
  );
}
