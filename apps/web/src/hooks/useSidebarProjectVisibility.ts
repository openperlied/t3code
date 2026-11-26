import { scopeProjectRef } from "@t3tools/client-runtime/environment";
import * as Schema from "effect/Schema";
import type { SidebarProjectGroupMember, SidebarProjectSnapshot } from "../sidebarProjectGrouping";
import { useLocalStorage } from "./useLocalStorage";

const hiddenProjectsSchema = Schema.Array(Schema.String);
const emptyKeys: readonly string[] = [];

export function useSidebarProjectVisibility() {
  const [keys, setKeys] = useLocalStorage(
    "t3code:sidebar:hidden-projects:v1",
    emptyKeys,
    hiddenProjectsSchema,
  );
  const hidden = new Set(keys);
  const isVisible = (member: SidebarProjectGroupMember) => !hidden.has(member.physicalProjectKey);
  const setVisible = (members: readonly SidebarProjectGroupMember[], visible: boolean) => {
    setKeys((current) => {
      const next = new Set(current);
      for (const member of members) {
        if (visible) next.delete(member.physicalProjectKey);
        else next.add(member.physicalProjectKey);
      }
      return [...next];
    });
  };
  const visibleFolders = (groups: readonly SidebarProjectSnapshot[]) => {
    if (hidden.size === 0) return groups;
    return groups.flatMap((group) => {
      const members = group.memberProjects.filter(isVisible);
      if (members.length === 0) return [];
      if (members.length === group.memberProjects.length) return [group];
      return [
        {
          ...group,
          ...members[0]!,
          memberProjects: members,
          groupedProjectCount: members.length,
          memberProjectRefs: members.map((member) =>
            scopeProjectRef(member.environmentId, member.id),
          ),
        },
      ];
    });
  };
  return { isVisible, setVisible, visibleFolders };
}
