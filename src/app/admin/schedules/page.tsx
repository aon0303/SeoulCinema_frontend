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
    startTime: "",
    endTime: "",
    adultPrice: "",
    youthPrice: "",
    childPrice: "",
  };
  const [scheduleForm, setScheduleForm] = useState(initialScheduleForm);

  useEffect(() => {
    loadData();
  }, []);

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
    } catch (err) {
      setError("데이터를 불러오는 중 오류가 발생했습니다.");
      console.error("Load data error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredSchedules = schedules.filter((schedule) => {
    const movie = movies.find((m) => m.movieId === schedule.movieId);
    const matchesSearch = movie?.title
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesTheater =
      selectedTheater === "전체" || schedule.theaterName === selectedTheater;
    return matchesSearch && matchesTheater;
  });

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

    try {
      setIsSaving(true);
      setError(null);
      // advanced API용 바디 변환
      const body = {
        movieId: Number(scheduleForm.movieId),
        theaterId: Number(scheduleForm.theaterId),
        scheduleStartTime: scheduleForm.startTime,
      };
      console.log(body);

      await scheduleApi.createSchedule(body);

      await loadData();
      setScheduleForm(initialScheduleForm);
      setIsAddDialogOpen(false);
      alert("상영일정이 등록되었습니다.");
    } catch (err) {
      setError("상영일정 등록 중 오류가 발생했습니다.");
      console.error("Create schedule error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditSchedule = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    setScheduleForm({
      movieId: schedule.movieId.toString(),
      theaterId: schedule.theaterId.toString(),
      startTime: schedule.scheduleStartTime,
      endTime: schedule.scheduleEndTime,
      adultPrice: "",
      youthPrice: "",
      childPrice: "",
    });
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

    try {
      setIsSaving(true);
      setError(null);

      // 수정 API용 바디 생성
      const body = {
        movieId: Number(scheduleForm.movieId),
        theaterId: Number(scheduleForm.theaterId),
        scheduleStartTime: scheduleForm.startTime,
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

      if (!response.ok) {
        throw new Error(`수정 실패: ${response.status}`);
      }

      await loadData();
      setEditingSchedule(null);
      setScheduleForm(initialScheduleForm);
      alert("상영일정이 수정되었습니다.");
    } catch (err) {
      setError("상영일정 수정 중 오류가 발생했습니다.");
      console.error("Update schedule error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSchedule = async (scheduleId: number) => {
    if (!confirm("정말로 이 상영일정을 삭제하시겠습니까?")) return;

    try {
      setError(null);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/admin/schedules/${scheduleId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`삭제 실패: ${response.status}`);
      }

      await loadData();
      alert("상영일정이 삭제되었습니다.");
    } catch (err) {
      setError("상영일정 삭제 중 오류가 발생했습니다.");
      console.error("Delete schedule error:", err);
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

            <Dialog>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  상영일정 등록
                </Button>
              </DialogTrigger>
              <DialogContent className="w-[800px]">
                <DialogHeader>
                  <DialogTitle>새 상영일정 등록</DialogTitle>
                  <DialogDescription>
                    새로운 상영일정 정보를 입력해주세요
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="movieId">영화*</Label>
                      <Select
                        value={scheduleForm.movieId}
                        onValueChange={(value) =>
                          setScheduleForm({ ...scheduleForm, movieId: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="영화를 선택하세요" />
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
                                (m) =>
                                  m.movieId === Number(scheduleForm.movieId)
                              )?.releaseDate
                            }
                          </span>
                        </div>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="theaterId">상영관*</Label>
                      <Select
                        value={scheduleForm.theaterId}
                        onValueChange={(value) =>
                          setScheduleForm({ ...scheduleForm, theaterId: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="상영관을 선택하세요" />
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
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    <div>
                      <Label htmlFor="startTime">시작 시간*</Label>
                      <Input
                        id="startTime"
                        type="datetime-local"
                        min={
                          movies.find(
                            (m) => m.movieId === Number(scheduleForm.movieId)
                          )?.releaseDate
                        }
                        value={scheduleForm.startTime}
                        onChange={(e) =>
                          setScheduleForm({
                            ...scheduleForm,
                            startTime: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="endTime">종료 시간*</Label>
                      <Input
                        id="endTime"
                        type="datetime-local"
                        value={scheduleForm.endTime}
                        onChange={(e) =>
                          setScheduleForm({
                            ...scheduleForm,
                            endTime: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="adultPrice">성인 가격*</Label>
                      <Input
                        id="adultPrice"
                        type="number"
                        value={scheduleForm.adultPrice}
                        onChange={(e) =>
                          setScheduleForm({
                            ...scheduleForm,
                            adultPrice: e.target.value,
                          })
                        }
                        className="pr-1"
                        placeholder="14000"
                      />
                    </div>
                    <div>
                      <Label htmlFor="youthPrice">청소년 가격*</Label>
                      <Input
                        id="youthPrice"
                        type="number"
                        value={scheduleForm.youthPrice}
                        onChange={(e) =>
                          setScheduleForm({
                            ...scheduleForm,
                            youthPrice: e.target.value,
                          })
                        }
                        placeholder="11000"
                      />
                    </div>
                    <div>
                      <Label htmlFor="childPrice">어린이 가격*</Label>
                      <Input
                        id="childPrice"
                        type="number"
                        value={scheduleForm.childPrice}
                        onChange={(e) =>
                          setScheduleForm({
                            ...scheduleForm,
                            childPrice: e.target.value,
                          })
                        }
                        placeholder="8000"
                      />
                    </div>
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
                        value={theater.theaterName}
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
                              {movies.find(
                                (m) => m.movieId === schedule.movieId
                              )?.title || ""}
                            </h3>
                            <Badge variant="outline">
                              {schedule.theaterName}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4" />
                              <span>
                                {schedule.scheduleStartTime} -{" "}
                                {schedule.scheduleEndTime}
                              </span>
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
            <DialogContent className="w-[800px] max-w-none px-10 py-8">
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
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-startTime">시작 시간*</Label>
                    <Input
                      id="edit-startTime"
                      type="datetime-local"
                      value={scheduleForm.startTime}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          startTime: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-endTime">종료 시간*</Label>
                    <Input
                      id="edit-endTime"
                      type="datetime-local"
                      value={scheduleForm.endTime}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          endTime: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="edit-adultPrice">성인 가격*</Label>
                    <Input
                      id="edit-adultPrice"
                      type="number"
                      value={scheduleForm.adultPrice}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          adultPrice: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-youthPrice">청소년 가격*</Label>
                    <Input
                      id="edit-youthPrice"
                      type="number"
                      value={scheduleForm.youthPrice}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          youthPrice: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-childPrice">어린이 가격*</Label>
                    <Input
                      id="edit-childPrice"
                      type="number"
                      value={scheduleForm.childPrice}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          childPrice: e.target.value,
                        })
                      }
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
