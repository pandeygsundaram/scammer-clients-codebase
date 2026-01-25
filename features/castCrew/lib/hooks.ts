export const getLocation = (job: any) => {
  const role = job?.audition_role?.[0];
  if (!role) return "Location TBD";
  const parts = [];
  if (role.shooting_city) parts.push(role.shooting_city);
  if (role.shooting_country) parts.push(role.shooting_country);
  return parts.join(", ") || "Location TBD";
};
