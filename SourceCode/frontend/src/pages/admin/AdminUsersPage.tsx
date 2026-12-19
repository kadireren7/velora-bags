import { Card, Chip, Skeleton, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material'
import { ErrorState } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { AdminPageTitle } from '../../layouts/AdminLayout'
import { adminService } from '../../services'
import { formatDate } from '../../utils/format'

/** "Kullanıcılar" tab: registered users (passwords are never sent to the frontend). */
export function AdminUsersPage() {
  useDocumentTitle('Kullanıcılar')
  const { data, loading, error, reload } = useApi(() => adminService.users(), [])
  return (
    <>
      <AdminPageTitle title="Kullanıcılar" subtitle={`${data?.length ?? 0} kayıtlı hesap`} />
      {error && <ErrorState message={error} onRetry={reload} />}
      <Card sx={{ overflowX: 'auto' }}>
        <Table size="small" sx={{ minWidth: 720 }}>
          <TableHead><TableRow><TableCell>Ad Soyad</TableCell><TableCell>E-posta</TableCell><TableCell>Telefon</TableCell><TableCell>Şehir</TableCell><TableCell>Rol</TableCell><TableCell>Sipariş</TableCell><TableCell>Kayıt</TableCell></TableRow></TableHead>
          <TableBody>
            {loading && Array.from({ length: 4 }).map((_, i) => <TableRow key={i}><TableCell colSpan={7}><Skeleton height={36} /></TableCell></TableRow>)}
            {data?.map((u) => (
              <TableRow key={u.id} hover>
                <TableCell sx={{ fontWeight: 500 }}>{u.fullName}</TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>{u.phone ?? '—'}</TableCell>
                <TableCell>{u.city ?? '—'}</TableCell>
                <TableCell><Chip size="small" label={u.role} color={u.role === 'ADMIN' ? 'primary' : 'default'} variant={u.role === 'ADMIN' ? 'filled' : 'outlined'} /></TableCell>
                <TableCell>{u.orderCount}</TableCell>
                <TableCell>{formatDate(u.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  )
}
