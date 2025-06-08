"use client";

import { useState } from "react";
import Header from "@/components/header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Gift, Star, Calendar, Percent } from "lucide-react";
import LoginModal from "@/components/login-modal";
import SignupModal from "@/components/signup-modal";

const membershipBenefits = [
  {
    grade: "브론즈",
    color: "bg-orange-300",
    benefits: ["기본 적립 1%", "생일 쿠폰 제공"],
    requirement: "가입 즉시",
  },
  {
    grade: "실버",
    color: "bg-gray-400",
    benefits: ["기본 적립 2%", "생일 쿠폰 제공", "매월 할인 쿠폰 1매"],
    requirement: "연간 10만원 이상 이용",
  },
  {
    grade: "골드",
    color: "bg-yellow-500",
    benefits: [
      "기본 적립 3%",
      "생일 쿠폰 제공",
      "매월 할인 쿠폰 2매",
      "우선 예매",
    ],
    requirement: "연간 30만원 이상 이용",
  },
  {
    grade: "플래티넘",
    color: "bg-blue-500",
    benefits: [
      "기본 적립 5%",
      "생일 쿠폰 제공",
      "매월 할인 쿠폰 3매",
      "우선 예매",
      "무료 팝콘 쿠폰",
    ],
    requirement: "연간 50만원 이상 이용",
  },
];

export default function BenefitsPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);

  const handleLogin = (email: string, password: string) => {
    console.log("로그인 시도:", email, password);
    setIsLoggedIn(true);
    setShowLoginModal(false);
  };

  const handleSignup = (userData: any) => {
    console.log("회원가입 시도:", userData);
    setShowSignupModal(false);
    setShowLoginModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        isLoggedIn={isLoggedIn}
        onLoginClick={() => setShowLoginModal(true)}
        onSignupClick={() => setShowSignupModal(true)}
        onLogout={() => setIsLoggedIn(false)}
      />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">혜택</h1>
          <p className="text-gray-600">
            서울 시네마의 멤버십과 포인트 제도를 확인하세요
          </p>
        </div>

        <Tabs defaultValue="coupons" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="membership">멤버십</TabsTrigger>
            <TabsTrigger value="points">포인트</TabsTrigger>
          </TabsList>

          <TabsContent value="membership" className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-4">멤버십 등급별 혜택</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {membershipBenefits.map((membership) => (
                  <Card key={membership.grade}>
                    <CardHeader>
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-4 h-4 rounded-full ${membership.color}`}
                        />
                        <CardTitle>{membership.grade}</CardTitle>
                      </div>
                      <CardDescription>
                        {membership.requirement}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {membership.benefits.map((benefit, index) => (
                          <li
                            key={index}
                            className="flex items-center space-x-2"
                          >
                            <Star className="w-4 h-4 text-yellow-500" />
                            <span className="text-sm">{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="points" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Gift className="w-5 h-5" />
                    <span>포인트 적립 안내</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>영화 관람</span>
                      <span className="font-medium">결제금액의 1~5%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>리뷰 작성</span>
                      <span className="font-medium">100포인트</span>
                    </div>
                    <div className="flex justify-between">
                      <span>생일 축하</span>
                      <span className="font-medium">1,000포인트</span>
                    </div>
                    <div className="flex justify-between">
                      <span>친구 추천</span>
                      <span className="font-medium">3,000포인트</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Percent className="w-5 h-5" />
                    <span>포인트 사용 안내</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>최소 사용 포인트</span>
                      <span className="font-medium">1,000포인트</span>
                    </div>
                    <div className="flex justify-between">
                      <span>사용 단위</span>
                      <span className="font-medium">100포인트</span>
                    </div>
                    <div className="flex justify-between">
                      <span>최대 사용 비율</span>
                      <span className="font-medium">결제금액의 50%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>포인트 유효기간</span>
                      <span className="font-medium">5년</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
