import { pageInfo } from '../seo';
import { Trainer } from './trainer';
export const metadata = pageInfo(
  '/me',
  'Trainer card',
  'Check your collection, manage a partner and sync progress across devices.',
  true,
);
export default function Page() {
  return <Trainer />;
}
