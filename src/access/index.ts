import type { Access, FieldAccess } from 'payload'

/** Users collection-д зөвхөн admin-ууд байдаг тул нэвтэрсэн хэрэглэгч = admin. */
export const isAdmin: Access = ({ req }) => Boolean(req.user)

export const isAdminField: FieldAccess = ({ req }) => Boolean(req.user)

export const anyone: Access = () => true

export const nobody: Access = () => false

export const nobodyField: FieldAccess = () => false
