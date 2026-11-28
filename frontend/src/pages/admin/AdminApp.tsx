import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLogin from './Login';
import AdminLayout from './Layout';
import Dashboard from './Dashboard';
import CrudManager, { type Column, type Field } from './CrudManager';
import OrdersAdmin from './OrdersAdmin';
import MediaAdmin from './MediaAdmin';
import SettingsAdmin from './SettingsAdmin';
import { AuditAdmin, CustomersAdmin } from './SimpleList';
import { Price } from '../../components/ui';

const publishedBadge = (row: Record<string, unknown>) =>
  row.published ? (
    <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-semibold text-accent">published</span>
  ) : (
    <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-[11px] font-semibold text-ink-faint">draft</span>
  );

const pagesFields: Field[] = [
  { name: 'title', label: 'Title' },
  { name: 'slug', label: 'Slug (auto from title if empty)', placeholder: 'about-us' },
  { name: 'type', label: 'Type', type: 'select', options: [{ value: 'page', label: 'Page' }, { value: 'post', label: 'Blog post' }] },
  { name: 'excerpt', label: 'Excerpt', type: 'textarea' },
  { name: 'meta_title', label: 'SEO meta title' },
  { name: 'meta_desc', label: 'SEO meta description', type: 'textarea' },
  { name: 'featured_image', label: 'Featured image path', placeholder: '/uploads/...' },
  { name: 'published', label: 'Published', type: 'checkbox' },
  { name: 'content_html', label: 'Content', type: 'rich', full: true },
];

const pagesColumns: Column<{ id: number }>[] = [
  { key: 'title', label: 'Title' },
  { key: 'slug', label: 'Slug', render: (r) => <span className="font-mono text-xs">{String((r as unknown as Record<string, unknown>).slug)}</span> },
  { key: 'type', label: 'Type' },
  { key: 'published', label: 'Status', render: (r) => publishedBadge(r as unknown as Record<string, unknown>) },
  { key: 'updated_at', label: 'Updated', render: (r) => new Date(String((r as unknown as Record<string, unknown>).updated_at)).toLocaleString() },
];

const productFields: Field[] = [
  { name: 'title', label: 'Title' },
  { name: 'slug', label: 'Slug', placeholder: 'auto from title' },
  { name: 'type', label: 'Type', type: 'select', options: [{ value: 'ebook', label: 'Ebook' }, { value: 'template', label: 'Template' }, { value: 'solution', label: 'Solution/service' }] },
  { name: 'category', label: 'Category' },
  { name: 'price_cents', label: 'Price (kobo/cents, e.g. 1500000 = ₦15,000)', type: 'number' },
  { name: 'currency', label: 'Currency', placeholder: 'NGN' },
  { name: 'tags', label: 'Tags (comma separated)' },
  { name: 'images', label: 'Images (JSON array of paths)', type: 'json' },
  { name: 'files', label: 'Downloadable files (JSON [{name,path}])', type: 'json' },
  { name: 'published', label: 'Published', type: 'checkbox' },
  { name: 'description_html', label: 'Description', type: 'rich', full: true },
];

const productColumns: Column<{ id: number }>[] = [
  { key: 'title', label: 'Title' },
  { key: 'type', label: 'Type' },
  { key: 'price_cents', label: 'Price', render: (r) => <Price cents={Number((r as unknown as Record<string, unknown>).price_cents)} /> },
  { key: 'published', label: 'Status', render: (r) => publishedBadge(r as unknown as Record<string, unknown>) },
];

const resourceFields: Field[] = [
  { name: 'title', label: 'Title' },
  { name: 'slug', label: 'Slug', placeholder: 'auto from title' },
  { name: 'kind', label: 'Kind', type: 'select', options: [{ value: 'powerbi', label: 'Power BI template' }, { value: 'excel', label: 'Excel template' }, { value: 'ebook', label: 'Ebook' }] },
  { name: 'price_cents', label: 'Price (cents)', type: 'number' },
  { name: 'currency', label: 'Currency', placeholder: 'NGN' },
  { name: 'tags', label: 'Tags (comma separated)' },
  { name: 'preview_url', label: 'Preview image path', placeholder: '/uploads/...' },
  { name: 'images', label: 'Images (JSON array)', type: 'json' },
  { name: 'files', label: 'Downloadable files (JSON [{name,path}])', type: 'json' },
  { name: 'published', label: 'Published', type: 'checkbox' },
  { name: 'description_html', label: 'Description', type: 'rich', full: true },
];

const resourceColumns: Column<{ id: number }>[] = [
  { key: 'title', label: 'Title' },
  { key: 'kind', label: 'Kind' },
  { key: 'price_cents', label: 'Price', render: (r) => <Price cents={Number((r as unknown as Record<string, unknown>).price_cents)} /> },
  { key: 'published', label: 'Status', render: (r) => publishedBadge(r as unknown as Record<string, unknown>) },
];

const trainingFields: Field[] = [
  { name: 'title', label: 'Title' },
  { name: 'slug', label: 'Slug', placeholder: 'auto from title' },
  { name: 'price_cents', label: 'Price per seat (cents)', type: 'number' },
  { name: 'currency', label: 'Currency', placeholder: 'NGN' },
  { name: 'capacity', label: 'Capacity (blank = unlimited)', type: 'number' },
  { name: 'schedules', label: 'Schedules (JSON [{start,end,time,mode}])', type: 'json', full: true },
  { name: 'trainers', label: 'Trainers (JSON [{name,bio}])', type: 'json', full: true },
  { name: 'attachments', label: 'Attachments (JSON [{name,path}])', type: 'json', full: true },
  { name: 'published', label: 'Published', type: 'checkbox' },
  { name: 'description_html', label: 'Description', type: 'rich', full: true },
  { name: 'syllabus_html', label: 'Syllabus', type: 'rich', full: true },
];

const trainingColumns: Column<{ id: number }>[] = [
  { key: 'title', label: 'Title' },
  { key: 'enrolled', label: 'Enrolled', render: (r) => { const x = r as unknown as Record<string, unknown>; return `${x.enrolled_count ?? 0}${x.capacity ? ` / ${x.capacity}` : ''}`; } },
  { key: 'price_cents', label: 'Price', render: (r) => <Price cents={Number((r as unknown as Record<string, unknown>).price_cents)} /> },
  { key: 'published', label: 'Status', render: (r) => publishedBadge(r as unknown as Record<string, unknown>) },
];

const userFields: Field[] = [
  { name: 'name', label: 'Name' },
  { name: 'email', label: 'Email' },
  { name: 'role', label: 'Role', type: 'select', options: [{ value: 'viewer', label: 'Viewer' }, { value: 'editor', label: 'Editor' }, { value: 'admin', label: 'Admin' }] },
  { name: 'password', label: 'Password (required on create; blank = unchanged)', placeholder: 'min 8 chars' },
];

const userColumns: Column<{ id: number }>[] = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role', render: (r) => <span className="rounded-full bg-primary-50 px-2 py-0.5 text-[11px] font-semibold text-primary-700 dark:bg-primary-100 dark:text-primary-300">{String((r as unknown as Record<string, unknown>).role)}</span> },
  { key: 'created_at', label: 'Created', render: (r) => new Date(String((r as unknown as Record<string, unknown>).created_at)).toLocaleDateString() },
];

// tags arrive as arrays from the API but are edited as comma-separated strings
const tagsTransform = (row: Record<string, unknown>) => ({
  ...row,
  tags: Array.isArray(row.tags) ? row.tags.join(', ') : row.tags ?? '',
});

export default function AdminApp() {
  return (
    <Routes>
      <Route path="login" element={<AdminLogin />} />
      <Route path="" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="pages" element={<CrudManager title="Pages & Blog" adminBase="/api/pages" columns={pagesColumns} fields={pagesFields} defaults={{ type: 'page', published: false }} />} />
        <Route path="products" element={<CrudManager title="Products" adminBase="/api/products" columns={productColumns} fields={productFields} defaults={{ type: 'template', currency: 'NGN', price_cents: 0, published: false }} transform={tagsTransform} />} />
        <Route path="resources" element={<CrudManager title="Resources" adminBase="/api/resources" columns={resourceColumns} fields={resourceFields} defaults={{ kind: 'ebook', currency: 'NGN', price_cents: 0, published: false }} transform={tagsTransform} />} />
        <Route path="trainings" element={<CrudManager title="Trainings" adminBase="/api/trainings" columns={trainingColumns} fields={trainingFields} defaults={{ currency: 'NGN', price_cents: 0, published: false }} />} />
        <Route path="orders" element={<OrdersAdmin />} />
        <Route path="customers" element={<CustomersAdmin />} />
        <Route path="media" element={<MediaAdmin />} />
        <Route path="users" element={<CrudManager title="Users & Roles" adminBase="/api/admin/users" columns={userColumns} fields={userFields} defaults={{ role: 'viewer' }} />} />
        <Route path="settings" element={<SettingsAdmin />} />
        <Route path="audit" element={<AuditAdmin />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
