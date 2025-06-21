'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PaymentSuccessPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handleSuccess = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const paymentKey = urlParams.get('paymentKey');
        const orderId = urlParams.get('orderId');
        const amount = urlParams.get('amount');
        const couponId = urlParams.get('couponId');

        if (!paymentKey || !orderId || !amount || !couponId) {
          throw new Error('필수 결제 정보가 누락되었습니다.');
        }

        // 서버에 결제 승인 요청 (필요 시)
        const query = new URLSearchParams({
          paymentKey,
          orderId,
          amount,
          couponId
        }).toString();

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/payment/success?${query}`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }, // 선택적
        });

        if (!res.ok) throw new Error('결제 승인 실패');

        alert('결제가 완료되었습니다.');
        router.replace('/');
      } catch (e: any) {
        alert('에러 발생: ' + e.message);
        router.replace('/');
      } finally {
        setIsLoading(false);
      }
    };

    handleSuccess();
  }, []);

  return <>{isLoading && <p>결제 처리 중입니다. 잠시만 기다려주세요...</p>}</>;
};
