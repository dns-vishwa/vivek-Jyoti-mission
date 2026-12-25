import type { Access, FieldAccess } from 'payload'

export const roles = ['super-admin', 'event-manager', 'content-editor', 'check-in'] as const
export const superAdmin: Access = ({ req }) => req.user?.role === 'super-admin'
export const managers: Access = ({ req }) => ['super-admin', 'event-manager'].includes(String(req.user?.role))
export const editors: Access = ({ req }) => ['super-admin', 'event-manager', 'content-editor'].includes(String(req.user?.role))
export const canSetRole: FieldAccess = ({ req }) => req.user?.role === 'super-admin'
export const published: Access = ({ req }) => req.user && req.user.role !== 'check-in' ? true : { _status: { equals: 'published' } }
export const never: Access = () => false
export const publicRead: Access = () => true
export const staff = (role: unknown) => ['super-admin', 'event-manager', 'check-in'].includes(String(role))
