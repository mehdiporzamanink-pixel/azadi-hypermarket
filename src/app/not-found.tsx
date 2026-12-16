import Link from 'next/link';
import { Chrome } from '../components/Chrome';

export default function NotFound() {
  return (
    <Chrome>
      <div className="nf">
        <img src="/shop/jump.webp" alt="" width={760} height={1350} loading="lazy" />
        <div>
          <h1>این صفحه پرید</h1>
          <p>صفحه‌ای که دنبالش بودی دیگه این‌جا نیست. شاید کالا تموم شده یا جابه‌جا شده باشه.</p>
          <Link className="btn btn-orange" href="/#shelves">رفتن به قفسه‌ها</Link>
        </div>
      </div>
    </Chrome>
  );
}
