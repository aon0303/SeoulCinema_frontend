"use client";

import { useState, useEffect } from "react";
import AdminHeader from "@/components/layout/admin-header";
import AdminAuthGuard from "@/components/layout/admin-auth-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAdminToken } from "@/lib/api/auth";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Calendar,
  Clock,
  Loader2,
} from "lucide-react";
import type { Schedule } from "@/types/theater/Schedule";
import type { Movie } from "@/types/movie/Movie";
import type { Theater } from "@/types/theater/Theater";
import { scheduleApi } from "@/lib/api";

// 타임라인 유틸 함수 추가
function getMinutesFromTimeString(timeString: string) {
  // timeString: 'YYYY-MM-DDTHH:mm' 또는 'HH:mm'
  const t = timeString.includes("T") ? timeString.split("T")[1] : timeString;
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

// 타임라인 유틸 함수 수정: 1px = 1.2분, 30분 = 25px, 전체 6:00~24:00(1080분=900px)
function getLeftPx(timeString: string) {
  // 6:00 기준, 1px = 1.2분
  const min = getMinutesFromTimeString(timeString) - 360;
  return min / 1.2;
}

function getWidthPx(start: string, end: string) {
  return (
    (getMinutesFromTimeString(end) - getMinutesFromTimeString(start)) / 1.2
  );
}

export default function AdminSchedulesPage() {
  const token = getAdminToken();

  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [theaters, setTheaters] = useState<Theater[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTheater, setSelectedTheater] = useState("전체");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initialScheduleForm = {
    movieId: "",
    theaterId: "",
    scheduleDate: "",
    startTime: "",
    endTime: "",
  };
  const [scheduleForm, setScheduleForm] = useState(initialScheduleForm);
  const [selectedDate, setSelectedDate] = useState("");
  const [tempBar, setTempBar] = useState<{ startTime: string } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const selectedMovie = movies.find(
      (m) => m.movieId === Number(scheduleForm.movieId)
    );

    if (selectedMovie && scheduleForm.startTime) {
      const startDate = new Date(scheduleForm.startTime + "Z");
      const endDate = new Date(
        startDate.getTime() + selectedMovie.runningTime * 60000
      ); // 분 → ms
      const formatted = endDate.toISOString().slice(0, 16); // yyyy-MM-ddTHH:mm

      setScheduleForm((prev) => ({
        ...prev,
        endTime: formatted,
      }));
    }
  }, [scheduleForm.startTime, scheduleForm.movieId]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [schedulesRes, moviesRes, theatersRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/admin/schedules`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/admin/movies`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/admin/theaters`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);
      const [schedulesData, moviesData, theatersData] = await Promise.all([
        schedulesRes.json(),
        moviesRes.json(),
        theatersRes.json(),
      ]);

      setSchedules(schedulesData || []);
      setMovies(moviesData || []);
      setTheaters(theatersData || []);
    } catch (err: unknown) {
      let message = "에러가 발생했습니다";

      if (err instanceof Error) {
        message = err.message;
      }

      setError(message);
      alert(message);
    } finally {
      setIsLoading(false);
    }
  };

  // 리스트/검색용 filteredSchedules (기존)
  const filteredSchedules = schedules.filter((sch) => {
    const matchesTheater =
      selectedTheater === "전체" ||
      sch.theaterId.toString() === selectedTheater;

    const matchesSearch =
      !searchTerm ||
      movies
        .find((m) => m.movieId === sch.movieId)
        ?.title?.toLowerCase()
        .includes(searchTerm.toLowerCase());

    return matchesTheater && matchesSearch;
  });

  // 타임라인(눈금자)용: 상영관+상영일자 기준
  const timelineSchedules = schedules.filter(
    (sch) =>
      sch.theaterId.toString() === scheduleForm.theaterId &&
      sch.scheduleDate === scheduleForm.scheduleDate
  );

  // 임시 바 겹침 체크 함수
  function isOverlap(start: string, runningTime: number) {
    const startMin = getMinutesFromTimeString(start);
    const endMin = startMin + runningTime;
    return filteredSchedules.some((sch) => {
      const schStart = getMinutesFromTimeString(sch.scheduleStartTime);
      const schEnd = getMinutesFromTimeString(sch.scheduleEndTime);
      return startMin < schEnd && endMin > schStart;
    });
  }

  const handleAddSchedule = async () => {
    if (
      !scheduleForm.movieId ||
      !scheduleForm.theaterId ||
      !scheduleForm.startTime
    ) {
      alert("모든 필수 항목을 입력해주세요.");
      return;
    }

    // 1. 선택한 영화 정보 찾기
    const selectedMovie = movies.find(
      (m) => m.movieId === Number(scheduleForm.movieId)
    );
    if (!selectedMovie) {
      alert("영화를 선택해주세요.");
      return;
    }

    // 2. 날짜 비교 (releaseDate: "YYYY-MM-DD", startTime: "YYYY-MM-DDTHH:mm")
    const releaseDate = new Date(selectedMovie.releaseDate);
    const scheduleDate = new Date(scheduleForm.startTime);

    if (scheduleDate.getTime() < releaseDate.getTime()) {
      alert(
        `선택한 상영일정은 개봉일(${selectedMovie.releaseDate}) 이후여야 합니다.`
      );
      return;
    }

    const now = new Date();
    if (scheduleDate.getTime() < now.getTime()) {
      alert("상영 시작 시간은 현재 시각 이후로만 설정할 수 있습니다.");
      return;
    }

    const startTime = new Date(scheduleForm.startTime);
    const endTime = new Date(scheduleForm.endTime);

    if (endTime.getTime() <= startTime.getTime()) {
      alert("마감 시간은 시작 시간 이후여야 합니다.");
      return;
    }

    try {
      setIsSaving(true);
      setError(null);

      console.log("✅ POST body:", {
        movieId: Number(scheduleForm.movieId),
        theaterId: Number(scheduleForm.theaterId),
        scheduleDate: scheduleForm.scheduleDate,
        scheduleStartTime: scheduleForm.startTime,
        scheduleEndTime: scheduleForm.endTime,
      });

      const body = {
        movieId: Number(scheduleForm.movieId),
        theaterId: Number(scheduleForm.theaterId),
        scheduleDate: scheduleForm.scheduleDate,
        scheduleStartTime: scheduleForm.startTime,
        scheduleEndTime: scheduleForm.endTime,
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/admin/schedules`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      const data = await res.json(); // ✅ 반드시 JSON 파싱

      if (!res.ok) {
        throw new Error(
          data.message || "상영일정 등록 중 오류가 발생했습니다."
        );
      }

      await loadData();
      setScheduleForm(initialScheduleForm);
      setIsAddDialogOpen(false);
      alert("상영일정이 등록되었습니다.");
    } catch (err: unknown) {
      let message = "에러가 발생했습니다";

      if (err instanceof Error) {
        message = err.message;
      }

      setError(message);
      alert(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditSchedule = (schedule: Schedule) => {
    const movie = movies.find((m) => m.movieId === schedule.movieId);
    let autoEndTime = schedule.scheduleEndTime;

    if (movie && schedule.scheduleStartTime) {
      const start = new Date(schedule.scheduleStartTime + "Z");
      const end = new Date(start.getTime() + movie.runningTime * 60000);
      autoEndTime = end.toISOString().slice(0, 16);
    }
    setScheduleForm({
      movieId: schedule.movieId.toString(),
      theaterId: schedule.theaterId.toString(),
      scheduleDate: schedule.scheduleDate,
      startTime: schedule.scheduleStartTime,
      endTime: autoEndTime,
    });
    setEditingSchedule(schedule);
  };

  const handleUpdateSchedule = async () => {
    if (!editingSchedule) return;

    if (
      !scheduleForm.movieId ||
      !scheduleForm.theaterId ||
      !scheduleForm.startTime
    ) {
      alert("모든 필수 항목을 입력해주세요.");
      return;
    }

    // 1. 선택한 영화 정보 찾기
    const selectedMovie = movies.find(
      (m) => m.movieId === Number(scheduleForm.movieId)
    );
    if (!selectedMovie) {
      alert("영화를 선택해주세요.");
      return;
    }

    // 2. 날짜 비교 (releaseDate: "YYYY-MM-DD", startTime: "YYYY-MM-DDTHH:mm")
    const releaseDate = new Date(selectedMovie.releaseDate);
    const scheduleDate = new Date(scheduleForm.startTime);

    if (scheduleDate < releaseDate) {
      alert("상영일정은 영화 개봉일 이후로만 등록할 수 있습니다.");
      return;
    }

    const now = new Date();
    if (scheduleDate.getTime() < now.getTime()) {
      alert("상영 시작 시간은 현재 시각 이후로만 설정할 수 있습니다.");
      return;
    }

    const startTime = new Date(scheduleForm.startTime);
    const endTime = new Date(scheduleForm.endTime);

    if (endTime.getTime() <= startTime.getTime()) {
      alert("마감 시간은 시작 시간 이후여야 합니다.");
      return;
    }

    try {
      setIsSaving(true);
      setError(null);

      // 수정 API용 바디 생성
      const body = {
        movieId: Number(scheduleForm.movieId),
        theaterId: Number(scheduleForm.theaterId),
        scheduleDate: scheduleForm.scheduleDate,
        scheduleStartTime: scheduleForm.startTime,
        scheduleEndTime: scheduleForm.endTime || undefined,
      };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/admin/schedules/${editingSchedule.scheduleId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "상영일정 수정 중 오류가 발생했습니다."
        );
      }

      await loadData();
      setEditingSchedule(null);
      setScheduleForm(initialScheduleForm);
      alert("상영일정이 수정되었습니다.");
    } catch (err: unknown) {
      let message = "에러가 발생했습니다";

      if (err instanceof Error) {
        message = err.message;
      }

      setError(message);
      alert(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSchedule = async (scheduleId: number) => {
    if (!confirm("정말로 이 상영일정을 삭제하시겠습니까?")) return;

    try {
      setError(null);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/admin/schedules/${scheduleId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      let data = null;
      if (res.status !== 204) {
        data = await res.json();
      }

      if (!res.ok) {
        throw new Error(
          data.message || "상영일정 등록 중 오류가 발생했습니다."
        );
      }

      await loadData();
      alert("상영일정이 삭제되었습니다.");
    } catch (err: unknown) {
      let message = "에러가 발생했습니다";

      if (err instanceof Error) {
        message = err.message;
      }

      setError(message);
      alert(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AdminAuthGuard>
      <div className="min-h-screen bg-gray-50">
        <AdminHeader />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">상영일정 관리</h1>
              <p className="text-gray-600">
                영화 상영일정을 등록, 수정, 삭제할 수 있습니다
              </p>
            </div>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  상영일정 등록
                </Button>
              </DialogTrigger>
              <DialogContent className="w-[1100px] max-w-none">
                <DialogHeader>
                  <DialogTitle>새 상영일정 등록</DialogTitle>
                  <DialogDescription>
                    새로운 상영일정 정보를 입력해주세요
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="modal-movieId">영화*</Label>
                      <Select
                        value={scheduleForm.movieId}
                        onValueChange={(value) =>
                          setScheduleForm((prev) => ({
                            ...prev,
                            movieId: value,
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="영화 선택" />
                        </SelectTrigger>
                        <SelectContent>
                          {movies.map((movie) => (
                            <SelectItem
                              key={movie.movieId}
                              value={movie.movieId.toString()}
                            >
                              {movie.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="edit-theaterId">상영관*</Label>
                      <Select
                        value={scheduleForm.theaterId}
                        onValueChange={(value) =>
                          setScheduleForm({ ...scheduleForm, theaterId: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {theaters.map((theater) => (
                            <SelectItem
                              key={theater.theaterId}
                              value={theater.theaterId.toString()}
                            >
                              {theater.theaterName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="modal-scheduleDate">상영일*</Label>
                      <Input
                        id="modal-scheduleDate"
                        type="date"
                        value={scheduleForm.scheduleDate}
                        onChange={(e) => {
                          const newDate = e.target.value;
                          const oldStartTime = scheduleForm.startTime;

                          let updatedStartTime = "";

                          if (oldStartTime) {
                            const timePart = oldStartTime.split("T")[1]; // HH:mm
                            updatedStartTime = `${newDate}T${timePart}`;
                          }

                          setScheduleForm((prev) => ({
                            ...prev,
                            scheduleDate: newDate,
                            startTime: updatedStartTime,
                          }));
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* 타임라인: 상영관만 기준 */}
                {scheduleForm.movieId &&
                  scheduleForm.scheduleDate &&
                  scheduleForm.theaterId && (
                    <div
                      className="relative w-full max-w-[900px] h-16 border bg-gray-100 mb-4"
                      style={{ userSelect: "none" }}
                      onClick={(e) => {
                        const movie = movies.find(
                          (m) => m.movieId === Number(scheduleForm.movieId)
                        );
                        if (!movie || !scheduleForm.scheduleDate) return;
                        const rect = e.currentTarget.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        // 1px = 1.2분, 30분 = 25px
                        let minutes = Math.round(
                          x * 1.2 - ((x * 1.2) % 30) + 360
                        ); // 30분 단위로 스냅
                        if (minutes < 360) minutes = 360;
                        if (minutes > 1440) minutes = 1440;
                        const hour = Math.floor(minutes / 60);
                        const min = minutes % 60;
                        const startTime = `${scheduleForm.scheduleDate}T${hour
                          .toString()
                          .padStart(2, "0")}:${min
                          .toString()
                          .padStart(2, "0")}`;
                        // 클릭한 위치가 이미 차 있는 시간대인지 체크 (수정 중이면 본인 스케줄은 제외)
                        const isOccupied = timelineSchedules.some((sch) => {
                          if (
                            editingSchedule &&
                            sch.scheduleId === editingSchedule.scheduleId
                          )
                            return false;
                          const schStart = getMinutesFromTimeString(
                            sch.scheduleStartTime
                          );
                          const schEnd = getMinutesFromTimeString(
                            sch.scheduleEndTime
                          );
                          return minutes >= schStart && minutes < schEnd;
                        });
                        if (isOccupied) return; // 이미 차 있으면 클릭 무시
                        setScheduleForm({
                          ...scheduleForm,
                          startTime,
                        });
                      }}
                    >
                      {/* 30분 단위 눈금선 렌더링 (6:00~24:00, 36개, 25px 간격) */}
                      {Array.from({ length: 37 }, (_, i) => {
                        const totalMin = 360 + i * 30;
                        const hour = Math.floor(totalMin / 60);
                        const min = totalMin % 60;
                        const label = min === 0 ? `${hour}:00` : `${hour}:30`;
                        return (
                          <div
                            key={i}
                            className="absolute top-0 text-[10px] text-gray-500"
                            style={{
                              left: `${i * 25}px`,
                              width: 25,
                              textAlign: "center",
                              borderLeft:
                                min === 0 ? "2px solid #bbb" : "1px solid #ddd",
                              height: min === 0 ? 16 : 10,
                            }}
                          >
                            {min === 0 && <span>{label}</span>}
                          </div>
                        );
                      })}
                      {/* 클릭한 위치에 세로선 표시 */}
                      {scheduleForm.startTime && (
                        <div
                          className="absolute top-0 h-16 border-l-2"
                          style={{
                            left: `${getLeftPx(scheduleForm.startTime)}px`,
                            borderColor: "#ef4444",
                            zIndex: 30,
                          }}
                        />
                      )}
                      {/* 이미 차 있는 시간대 오버레이 */}
                      {timelineSchedules.map((sch) => {
                        const left = getLeftPx(sch.scheduleStartTime);
                        const width = getWidthPx(
                          sch.scheduleStartTime,
                          sch.scheduleEndTime
                        );
                        return (
                          <div
                            key={sch.scheduleId}
                            className="absolute top-0 h-16 bg-gray-400/40 cursor-not-allowed z-10"
                            style={{ left: `${left}px`, width: `${width}px` }}
                            title="이미 예약된 시간대입니다."
                          />
                        );
                      })}
                      {/* 기존 스케줄 바 */}
                      {timelineSchedules.map((sch) => {
                        const movie = movies.find(
                          (m) => m.movieId === sch.movieId
                        );
                        return (
                          <div
                            key={sch.scheduleId}
                            className="absolute top-6 h-6 rounded px-2 flex items-center text-xs font-medium bg-blue-400 z-20"
                            style={{
                              left: `${getLeftPx(sch.scheduleStartTime)}px`,
                              width: `${getWidthPx(
                                sch.scheduleStartTime,
                                sch.scheduleEndTime
                              )}px`,
                            }}
                          >
                            {movie ? movie.title : "(영화 정보 없음)"}
                          </div>
                        );
                      })}
                    </div>
                  )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startTime">시작 시간*</Label>
                    <Input
                      id="startTime"
                      type="datetime-local"
                      value={scheduleForm.startTime}
                      readOnly
                      className="bg-gray-100 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <Label htmlFor="endTime">종료 시간</Label>
                    <Input
                      id="endTime"
                      type="datetime-local"
                      value={scheduleForm.endTime}
                      readOnly
                      className="bg-gray-100 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button onClick={handleAddSchedule} disabled={isSaving}>
                    {isSaving && (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    )}
                    등록
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {/* 검색 및 필터 */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="영화 제목으로 검색..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select
                  value={selectedTheater}
                  onValueChange={setSelectedTheater}
                >
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="전체">전체 상영관</SelectItem>
                    {theaters.map((theater) => (
                      <SelectItem
                        key={theater.theaterId}
                        value={theater.theaterId.toString()}
                      >
                        {theater.theaterName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* 상영일정 목록 */}
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="w-8 h-8 animate-spin" />
              <span className="ml-2">상영일정을 불러오는 중...</span>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredSchedules.map((schedule) => (
                <Card key={schedule.scheduleId}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Calendar className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold text-lg">
                              {schedule.movieTitle}
                            </h3>
                            <Badge variant="outline">
                              {schedule.theaterName}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                            {schedule.movieDescription}
                          </p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4" />
                              <span>
                                {schedule.scheduleStartTime} -{" "}
                                {schedule.scheduleEndTime}
                              </span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <span>🎬</span>
                              <span>{schedule.runningTime}분</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <span>🪑</span>
                              <span>{schedule.totalSeats}석</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <span>📅</span>
                              <span>{schedule.scheduleDate}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditSchedule(schedule)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() =>
                            handleDeleteSchedule(schedule.scheduleId)
                          }
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {filteredSchedules.length === 0 && !isLoading && (
                <div className="text-center py-12">
                  <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">
                    {searchTerm
                      ? "검색 결과가 없습니다."
                      : "등록된 상영일정이 없습니다."}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* 상영일정 수정 다이얼로그 */}
          <Dialog
            open={!!editingSchedule}
            onOpenChange={(open) => !open && setEditingSchedule(null)}
          >
            <DialogContent className="w-[1100px] max-w-none px-10 py-8">
              <DialogHeader>
                <DialogTitle>상영일정 수정</DialogTitle>
                <DialogDescription>
                  상영일정 정보를 수정해주세요
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-movieId">영화*</Label>
                    <Select
                      value={scheduleForm.movieId}
                      onValueChange={(value) =>
                        setScheduleForm({ ...scheduleForm, movieId: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {movies.map((movie) => (
                          <SelectItem
                            key={movie.movieId}
                            value={movie.movieId.toString()}
                          >
                            {movie.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {scheduleForm.movieId && (
                      <div className="text-sm text-gray-500 mt-1">
                        개봉일:{" "}
                        <span className="font-medium">
                          {
                            movies.find(
                              (m) => m.movieId === Number(scheduleForm.movieId)
                            )?.releaseDate
                          }
                        </span>
                      </div>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="edit-theaterId">상영관*</Label>
                    <Select
                      value={scheduleForm.theaterId}
                      onValueChange={(value) =>
                        setScheduleForm({ ...scheduleForm, theaterId: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {theaters.map((theater) => (
                          <SelectItem
                            key={theater.theaterId}
                            value={theater.theaterId.toString()}
                          >
                            {theater.theaterName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="modal-scheduleDate">상영일*</Label>
                    <Input
                      id="modal-scheduleDate"
                      type="date"
                      value={scheduleForm.scheduleDate}
                      onChange={(e) => {
                        const newDate = e.target.value;
                        const oldStartTime = scheduleForm.startTime;

                        let updatedStartTime = "";

                        if (oldStartTime) {
                          const timePart = oldStartTime.split("T")[1]; // HH:mm
                          updatedStartTime = `${newDate}T${timePart}`;
                        }

                        setScheduleForm((prev) => ({
                          ...prev,
                          scheduleDate: newDate,
                          startTime: updatedStartTime,
                        }));
                      }}
                    />
                  </div>
                </div>
                {/* === 시간 눈금자 바 삽입 === */}
                {scheduleForm.movieId &&
                  scheduleForm.theaterId &&
                  scheduleForm.scheduleDate && (
                    <div
                      className="relative w-full max-w-[900px] h-16 border bg-gray-100 mb-4"
                      style={{ userSelect: "none" }}
                      onClick={(e) => {
                        const movie = movies.find(
                          (m) => m.movieId === Number(scheduleForm.movieId)
                        );
                        if (!movie || !scheduleForm.scheduleDate) return;
                        const rect = e.currentTarget.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        // 1px = 1.2분, 30분 = 25px
                        let minutes = Math.round(
                          x * 1.2 - ((x * 1.2) % 30) + 360
                        ); // 30분 단위로 스냅
                        if (minutes < 360) minutes = 360;
                        if (minutes > 1440) minutes = 1440;
                        const hour = Math.floor(minutes / 60);
                        const min = minutes % 60;
                        const startTime = `${scheduleForm.scheduleDate}T${hour
                          .toString()
                          .padStart(2, "0")}:${min
                          .toString()
                          .padStart(2, "0")}`;
                        // 클릭한 위치가 이미 차 있는 시간대인지 체크 (수정 중이면 본인 스케줄은 제외)
                        const isOccupied = timelineSchedules.some((sch) => {
                          if (
                            editingSchedule &&
                            sch.scheduleId === editingSchedule.scheduleId
                          )
                            return false;
                          const schStart = getMinutesFromTimeString(
                            sch.scheduleStartTime
                          );
                          const schEnd = getMinutesFromTimeString(
                            sch.scheduleEndTime
                          );
                          return minutes >= schStart && minutes < schEnd;
                        });
                        if (isOccupied) return; // 이미 차 있으면 클릭 무시
                        setScheduleForm({
                          ...scheduleForm,
                          startTime,
                        });
                      }}
                    >
                      {/* 30분 단위 눈금선 렌더링 (6:00~24:00, 36개, 25px 간격) */}
                      {Array.from({ length: 37 }, (_, i) => {
                        const totalMin = 360 + i * 30;
                        const hour = Math.floor(totalMin / 60);
                        const min = totalMin % 60;
                        const label = min === 0 ? `${hour}:00` : `${hour}:30`;
                        return (
                          <div
                            key={i}
                            className="absolute top-0 text-[10px] text-gray-500"
                            style={{
                              left: `${i * 25}px`,
                              width: 25,
                              textAlign: "center",
                              borderLeft:
                                min === 0 ? "2px solid #bbb" : "1px solid #ddd",
                              height: min === 0 ? 16 : 10,
                            }}
                          >
                            {min === 0 && <span>{label}</span>}
                          </div>
                        );
                      })}
                      {/* 클릭한 위치에 세로선 표시 */}
                      {scheduleForm.startTime && (
                        <div
                          className="absolute top-0 h-16 border-l-2"
                          style={{
                            left: `${getLeftPx(scheduleForm.startTime)}px`,
                            borderColor: "#ef4444",
                            zIndex: 30,
                          }}
                        />
                      )}
                      {/* 이미 차 있는 시간대 오버레이 */}
                      {timelineSchedules.map((sch) => {
                        const left = getLeftPx(sch.scheduleStartTime);
                        const width = getWidthPx(
                          sch.scheduleStartTime,
                          sch.scheduleEndTime
                        );
                        return (
                          <div
                            key={sch.scheduleId}
                            className="absolute top-0 h-16 bg-gray-400/40 cursor-not-allowed z-10"
                            style={{ left: `${left}px`, width: `${width}px` }}
                            title="이미 예약된 시간대입니다."
                          />
                        );
                      })}
                      {/* 기존 스케줄 바 */}
                      {timelineSchedules.map((sch) => {
                        const movie = movies.find(
                          (m) => m.movieId === sch.movieId
                        );
                        return (
                          <div
                            key={sch.scheduleId}
                            className="absolute top-6 h-6 rounded px-2 flex items-center text-xs font-medium bg-blue-400 z-20"
                            style={{
                              left: `${getLeftPx(sch.scheduleStartTime)}px`,
                              width: `${getWidthPx(
                                sch.scheduleStartTime,
                                sch.scheduleEndTime
                              )}px`,
                            }}
                          >
                            {movie ? movie.title : "(영화 정보 없음)"}
                          </div>
                        );
                      })}
                    </div>
                  )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-startTime">시작 시간*</Label>
                    <Input
                      id="edit-startTime"
                      type="datetime-local"
                      value={scheduleForm.startTime}
                      readOnly
                      className="bg-gray-100 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-endTime">종료 시간*</Label>
                    <Input
                      id="edit-endTime"
                      type="datetime-local"
                      value={scheduleForm.endTime}
                      readOnly
                      className="bg-gray-100 cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setEditingSchedule(null)}
                >
                  취소
                </Button>
                <Button onClick={handleUpdateSchedule} disabled={isSaving}>
                  {isSaving && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  수정
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </AdminAuthGuard>
  );
}
