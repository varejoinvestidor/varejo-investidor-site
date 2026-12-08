import type { PublisherRole } from "../types";
import type { AdminFunction } from "./access";
import { adminWorkspaces } from "./workspace";

const normalize = (value: string) =>
  value.normalize("NFD").replace(/\p{Mark}/gu, "").toLocaleLowerCase("pt-BR");

export function searchAdminDestinations(
  role: PublisherRole,
  view: AdminFunction | null,
  query: string,
  scope = "",
) {
  const tokens = normalize(query.trim()).split(/\s+/).filter(Boolean);
  return adminWorkspaces(role, view)
    .filter(({ id }) => !scope || id === scope)
    .flatMap(({ id, label, items }) => items
      .filter((item) => {
        const destination = normalize(`${item.label} ${item.href.replace(/[/-]/g, " ")}`);
        const group = normalize(label);
        return tokens.every((token) => destination.includes(token)) || tokens.every((token) => group.includes(token));
      })
      .map((item) => ({ ...item, group: label, groupId: id })));
}
