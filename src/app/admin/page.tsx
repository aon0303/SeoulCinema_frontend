"use client";

import { useState, useEffect } from "react";
import AdminHeader from "@/components/layout/admin-header";
import AdminAuthGuard from "@/components/layout/admin-auth-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  Film,
  Calendar,
  Building,
  User,
  Tags,
  Gift,
  Award,
} from "lucide-react";
import {
  movieApi,
  actorApi,
  genreApi,
  theaterApi,
  scheduleApi,
  couponApi,
  userApi,
} from "@/lib/api";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface DashboardStats {
  totalUsers: number;
  totalMovies: number;
  totalActors: number;
  totalGenres: number;
  totalTheaters: number;
  totalSchedules: number;
  totalCoupons: number;
}

const navItems = [
  { href: "/admin/movies", label: "영화 관리", icon: Film },
  { href: "/admin/actors", label: "배우 관리", icon: User },
  { href: "/admin/theaters", label: "상영관 관리", icon: Building },
  { href: "/admin/schedules", label: "상영일정 관리", icon: Calendar },
  { href: "/admin/users", label: "고객 관리", icon: Users },
  { href: "/admin/coupons", label: "쿠폰 관리", icon: Gift },
  { href: "/admin/client-levels", label: "등급 관리", icon: Award },
  { href: "/admin/genres", label: "장르 관리", icon: Tags },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalMovies: 0,
    totalActors: 0,
    totalGenres: 0,
    totalTheaters: 0,
    totalSchedules: 0,
    totalCoupons: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pathname = usePathname();

  // 대시보드 통계 로드
  const loadDashboardStats = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // 병렬로 모든 데이터 조회
      const [users, movies, actors, genres, theaters, schedules, coupons] =
        await Promise.all([
          userApi.getAllUsers().catch(() => []),
          movieApi.getAllMovies().catch(() => []),
          actorApi.getAllActors().catch(() => []),
          genreApi.getAllGenres().catch(() => []),
          theaterApi.getAllTheaters().catch(() => []),
          scheduleApi.getAllSchedules().catch(() => []),
          couponApi.getAllCoupons().catch(() => []),
        ]);

      setStats({
        totalUsers: users.length,
        totalMovies: movies.length,
        totalActors: actors.length,
        totalGenres: genres.length,
        totalTheaters: theaters.length,
        totalSchedules: schedules.length,
        totalCoupons: coupons.length,
      });
    } catch (err) {
      console.error("Failed to load dashboard stats:", err);
      setError("통계 데이터를 불러오는데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardStats();
  }, []);

  return (
    <AdminAuthGuard>
      <div className="min-h-screen bg-slate-50">
        <AdminHeader />

        <main className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">
              관리자 대시보드
            </h1>
            <p className="text-slate-600 mt-2">
              시스템 전체 현황을 한눈에 확인하세요
            </p>
          </div>

          {/* Navigation */}
          <nav className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center justify-center p-4 rounded-lg border bg-white hover:bg-accent hover:text-accent-foreground transition-colors",
                    pathname === item.href
                      ? "bg-accent text-accent-foreground"
                      : "bg-white"
                  )}
                >
                  <Icon className="h-6 w-6 mb-2" />
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Error State */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">총 회원수</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isLoading ? "..." : stats.totalUsers.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">전체 등록 회원</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">등록 영화</CardTitle>
                <Film className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isLoading ? "..." : stats.totalMovies.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">현재 상영작</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">등록 배우</CardTitle>
                <User className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isLoading ? "..." : stats.totalActors.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">전체 배우</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">영화 장르</CardTitle>
                <Tags className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isLoading ? "..." : stats.totalGenres.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">등록된 장르</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">상영관</CardTitle>
                <Building className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isLoading ? "..." : stats.totalTheaters.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">운영중인 상영관</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">상영 일정</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isLoading ? "..." : stats.totalSchedules.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">예정된 상영</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">쿠폰</CardTitle>
                <Gift className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isLoading ? "..." : stats.totalCoupons.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">발행된 쿠폰</p>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </AdminAuthGuard>
  );
}
