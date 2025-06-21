'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PaymentSuccessPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handleFail = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const message = urlParams.get('message');

        alert(`결제가 실패했습니다.\n[${code}] ${decodeURIComponent(message || '')}`);
      } catch (e) {
        alert('알 수 없는 결제 실패입니다.');
      } finally {
        router.replace('/');
        setIsLoading(false);
      }
    };

    handleFail();
  }, []);

  return <>{isLoading && <p>결제 실패 처리 중입니다...</p>}</>;
};
