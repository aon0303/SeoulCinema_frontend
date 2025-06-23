"use client";

import { useState, useEffect, useMemo } from "react";
import AdminHeader from "@/components/layout/admin-header";
import AdminAuthGuard from "@/components/layout/admin-auth-guard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Loader2,
  MapPin,
  Settings,
  Save,
  RotateCcw,
} from "lucide-react";
import { theaterApi } from "@/lib/api";

interface Theater {
  theaterId: number;
  theaterName: string;
  theaterLocation?: string;
  totalSeats: number;
  rows?: number;
  columns?: number;
  seatLayout?: Seat[][];
}

interface BackendSeat {
  seatId: number;
  theaterId: number;
  theaterName: string;
  rowNumber: number;
  columnNumber: number;
}

interface Seat {
  id: string;
  seatId?: number; // 백엔드 ID
  row: string;
  number: number;
  isAvailable: boolean;
  x: number;
  y: number;
  exists: boolean; // 백엔드에 실제로 존재하는 좌석인지
  pendingAction?: "create" | "delete"; // 생성 또는 삭제 예정
}

// 기본 좌석 배치 생성 함수
function generateDefaultSeatLayout(rows: number, columns: number): Seat[][] {
  const layout: Seat[][] = [];
  const rowLabels = [
    "A",
    "B",
    "C",
    "D",
    "E",
    "F",
    "G",
    "H",
    "I",
    "J",
    "K",
    "L",
    "M",
    "N",
    "O",
    "P",
  ];

  for (let i = 0; i < rows; i++) {
    const row: Seat[] = [];
    for (let j = 1; j <= columns; j++) {
      row.push({
        id: `${rowLabels[i]}-${j}`,
        row: rowLabels[i],
        number: j,
        isAvailable: true,
        x: j - 1,
        y: i,
        exists: true,
        pendingAction: undefined, // 초기화
      });
    }
    layout.push(row);
  }
  return layout;
}

// 앞자리부터 totalSeats만큼 좌석을 배치하는 함수
function generateDefaultSeatLayoutWithCount(
  rows: number,
  columns: number,
  totalSeats: number
): Seat[][] {
  const layout: Seat[][] = [];
  const rowLabels = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  let count = 0;

  for (let i = 0; i < rows; i++) {
    const row: Seat[] = [];
    for (let j = 1; j <= columns; j++) {
      const seatExists = count < totalSeats;

      row.push({
        id: `${rowLabels[i]}-${j}`,
        row: rowLabels[i],
        number: j,
        isAvailable: seatExists, // ✅ 예매 가능 여부
        x: j - 1,
        y: i,
        exists: seatExists, // ✅ 좌석 존재 여부
        pendingAction: undefined,
      });

      if (seatExists) count++;
    }
    layout.push(row);
  }

  return layout;
}

export default function AdminTheatersPage() {
  const [theaters, setTheaters] = useState<Theater[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingTheater, setEditingTheater] = useState<Theater | null>(null);
  const [selectedTheater, setSelectedTheater] = useState<Theater | null>(null);
  const [editingSeatLayout, setEditingSeatLayout] = useState<Theater | null>(
    null
  );
  const [tempSeatLayout, setTempSeatLayout] = useState<Seat[][] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const currentSeatCount = useMemo(() => {
    return tempSeatLayout?.flat().filter((seat) => seat.exists).length || 0;
  }, [tempSeatLayout]);

  const [error, setError] = useState<string | null>(null);

  const [theaterForm, setTheaterForm] = useState({
    theaterName: "",
    rows: "",
    columns: "",
    totalSeats: "",
  });

  useEffect(() => {
    loadTheaters();
  }, []);

  const loadTheaters = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const API_BASE_URL =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      const adminToken = localStorage.getItem("admin_token");

      const response = await fetch(`${API_BASE_URL}/admin/theaters`, {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });

      if (!response.ok) {
        throw new Error("상영관 목록을 불러올 수 없습니다.");
      }

      const theaters: Theater[] = await response.json();

      // ✅ 각 상영관의 좌석 수 계산 후 totalSeats 덮어쓰기
      const theatersWithSeatCount = await Promise.all(
        theaters.map(async (theater) => {
          try {
            const seats = await loadTheaterSeats(theater.theaterId);
            return {
              ...theater,
              totalSeats: seats.length,
            };
          } catch (err) {
            console.error(
              `상영관 ${theater.theaterName} 좌석 수 계산 실패`,
              err
            );
            return theater;
          }
        })
      );

      setTheaters(theatersWithSeatCount);
    } catch (err) {
      setError("상영관 목록을 불러오는 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTheaters = theaters.filter((theater) =>
    theater.theaterName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddTheater = async () => {
    if (!theaterForm.theaterName || !theaterForm.rows || !theaterForm.columns) {
      setError("모든 필수 항목을 입력해주세요.");
      return;
    }

    const duplicate = theaters.some(
      (t) =>
        t.theaterName.trim().toLowerCase() ===
        theaterForm.theaterName.trim().toLowerCase()
    );

    if (duplicate) {
      setError("같은 이름의 상영관이 이미 존재합니다.");
      return;
    }

    const rows = parseInt(theaterForm.rows);
    const columns = parseInt(theaterForm.columns);
    const totalSeats = rows * columns; // ✅ 총 좌석 수 자동 계산

    try {
      setIsSaving(true);
      setError(null);

      const API_BASE_URL =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      const adminToken = localStorage.getItem("admin_token");

      const response = await fetch(`${API_BASE_URL}/admin/theaters`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          theaterName: theaterForm.theaterName,
          rows: rows,
          columns: columns,
          totalSeats: totalSeats, // ✅ 여기에 자동 계산된 좌석 수 전달
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error("상영관 등록에 실패했습니다.");
      }

      await loadTheaters();

      setTheaterForm({
        theaterName: "",
        rows: "",
        columns: "",
        totalSeats: "",
      });

      alert("상영관이 등록되었습니다.");
    } catch (err) {
      setError("상영관 등록 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditTheater = (theater: Theater) => {
    setEditingTheater(theater);
    setTheaterForm({
      theaterName: theater.theaterName,
      rows: theater.rows?.toString() || "",
      columns: theater.columns?.toString() || "",
      totalSeats: theater.totalSeats?.toString() || "",
    });
  };

  const handleUpdateTheater = async () => {
    if (!editingTheater) return;

    const rows = parseInt(theaterForm.rows);
    const columns = parseInt(theaterForm.columns);

    if (!theaterForm.theaterName || isNaN(rows) || isNaN(columns)) {
      setError("모든 필수 항목을 입력해주세요.");
      return;
    }

    try {
      setIsSaving(true);
      setError(null);

      const theaterData = {
        theaterName: theaterForm.theaterName,
        rows,
        columns,
      };

      const API_BASE_URL =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      const adminToken = localStorage.getItem("admin_token");

      const response = await fetch(
        `${API_BASE_URL}/admin/theaters/${editingTheater.theaterId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify(theaterData),
        }
      );

      if (!response.ok) {
        throw new Error("상영관 수정에 실패했습니다.");
      }

      await loadTheaters();

      setEditingTheater(null);
      setTheaterForm({
        theaterName: "",
        rows: "",
        columns: "",
        totalSeats: "",
      });
      alert("상영관 정보가 수정되었습니다.");
    } catch (err) {
      setError("상영관 수정 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleFillAllSeats = () => {
    if (!editingSeatLayout) return;

    const rows = editingSeatLayout.rows || 0;
    const columns = editingSeatLayout.columns || 0;

    const newLayout: Seat[][] = [];

    for (let i = 0; i < rows; i++) {
      const row: Seat[] = [];
      const rowChar = String.fromCharCode(65 + i);

      for (let j = 0; j < columns; j++) {
        row.push({
          id: `${rowChar}-${j + 1}`,
          row: rowChar,
          number: j + 1,
          isAvailable: true,
          x: j,
          y: i,
          exists: true,
          pendingAction: "create",
        });
      }

      newLayout.push(row);
    }

    setTempSeatLayout(newLayout);
  };

  const handleDeleteAllSeats = async (theaterId: number) => {
    if (!confirm("정말로 이 상영관의 모든 좌석을 삭제하시겠습니까?")) return;

    try {
      setIsSaving(true);

      await theaterApi.deleteAllTheaterSeats(theaterId);

      // ✅ 모달 닫기
      setEditingSeatLayout((prev) =>
        prev ? { ...prev, totalSeats: 0 } : null
      );

      setTempSeatLayout(
        (prev) =>
          prev?.map((row) =>
            row.map((seat) => ({
              ...seat,
              exists: false,
              isAvailable: false,
              pendingAction: undefined,
            }))
          ) || []
      );

      // ✅ 데이터 다시 불러오기
      await loadTheaters();

      alert("모든 좌석이 삭제되었습니다.");
    } catch (err) {
      alert("좌석 삭제 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTheater = async (theaterId: number) => {
    if (!confirm("정말로 이 상영관과 모든 좌석을 삭제하시겠습니까?")) return;

    try {
      setError(null);

      // 1. 좌석 먼저 삭제
      await theaterApi.deleteAllTheaterSeats(theaterId);

      // 2. 상영관 삭제
      await theaterApi.deleteTheater(theaterId);

      // 3. 목록 새로고침
      await loadTheaters();

      alert("상영관과 모든 좌석이 삭제되었습니다.");
    } catch (err) {
      setError("상영관 삭제 중 오류가 발생했습니다.");
    }
  };

  // 백엔드에서 실제 좌석 데이터 가져오기
  const loadTheaterSeats = async (
    theaterId: number
  ): Promise<BackendSeat[]> => {
    try {
      const API_BASE_URL =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      const adminToken = localStorage.getItem("admin_token");

      const response = await fetch(
        `${API_BASE_URL}/admin/theaters/${theaterId}/seats`,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error("좌석 데이터를 불러올 수 없습니다.");
      }

      const seats = await response.json();
      return seats;
    } catch (error) {
      return [];
    }
  };

  // 백엔드 좌석 데이터를 기반으로 실제 좌석 배치 생성
  const generateRealSeatLayout = async (
    theater: Theater
  ): Promise<Seat[][]> => {
    const rows = theater.rows || 10;
    const columns = theater.columns || 15;

    const backendSeats = await loadTheaterSeats(theater.theaterId);

    // 백엔드 좌석이 없거나 적은 경우, totalSeats 기반으로 fallback
    if (backendSeats.length === 0 && theater.totalSeats > 0) {
      return generateDefaultSeatLayoutWithCount(
        rows,
        columns,
        theater.totalSeats
      );
    }

    // 백엔드 좌석 데이터를 맵으로 변환 (row, column -> seat)
    const seatMap = new Map<string, BackendSeat>();
    backendSeats.forEach((seat) => {
      const key = `${seat.rowNumber}-${seat.columnNumber}`;
      seatMap.set(key, seat);
      console.log(`로드된 좌석: ${key}, seatId: ${seat.seatId}`);
    });

    const layout: Seat[][] = [];

    for (let i = 1; i <= rows; i++) {
      const row: Seat[] = [];
      for (let j = 1; j <= columns; j++) {
        const key = `${i}-${j}`;
        const backendSeat = seatMap.get(key);

        const seat = {
          id: `${String.fromCharCode(64 + i)}-${j}`,
          seatId: backendSeat?.seatId,
          row: String.fromCharCode(64 + i),
          number: j,
          isAvailable: !!backendSeat, // 좌석 존재 시만 true
          x: j - 1,
          y: i,
          exists: !!backendSeat, // 좌석 존재 여부
          pendingAction: undefined,
        };

        if (backendSeat) {
          console.log(
            `좌석 생성: ${seat.id}, seatId: ${seat.seatId}, exists: ${seat.exists}`
          );
        }

        row.push(seat);
      }
      layout.push(row);
    }

    return layout;
  };

  const handleEditSeatLayout = async (theater: Theater) => {
    try {
      setIsLoading(true);
      setEditingSeatLayout(theater);

      // 백엔드에서 실제 좌석 데이터를 가져와서 배치 생성
      const realLayout = await generateRealSeatLayout(theater);
      setTempSeatLayout(JSON.parse(JSON.stringify(realLayout))); // 깊은 복사
    } catch (error) {
      setError("좌석 배치를 불러오는 중 오류가 발생했습니다.");

      // 오류 시 앞자리부터 totalSeats만큼 좌석 배치 사용
      const defaultLayout = generateDefaultSeatLayoutWithCount(
        theater.rows || 10,
        theater.columns || 15,
        theater.totalSeats || 0
      );
      setTempSeatLayout(defaultLayout);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSeatClick = async (rowIndex: number, seatIndex: number) => {
    if (!tempSeatLayout || !editingSeatLayout) {
      return;
    }

    const newLayout = [...tempSeatLayout];
    const seat = newLayout[rowIndex][seatIndex];
    const rowNumber = rowIndex + 1;
    const columnNumber = seatIndex + 1;

    // 좌석 존재 상태를 토글 (UI만 업데이트, 저장 시에만 DB 반영)
    if (seat.exists) {
      // 좌석 제거 (UI에서만)
      newLayout[rowIndex][seatIndex] = {
        ...seat,
        exists: false,
        isAvailable: false,
        pendingAction: "delete", // 삭제 예정 표시
      };
    } else {
      // 좌석 생성 (UI에서만)
      newLayout[rowIndex][seatIndex] = {
        ...seat,
        exists: true,
        isAvailable: true,
        pendingAction: "create", // 생성 예정 표시
      };
    }

    setTempSeatLayout(newLayout);
  };

  const handleSaveSeatLayout = async () => {
    if (!editingSeatLayout || !tempSeatLayout) return;

    try {
      setIsSaving(true);

      const theaterId = editingSeatLayout.theaterId;
      const changes = [];

      // 변경사항 수집
      for (let rowIndex = 0; rowIndex < tempSeatLayout.length; rowIndex++) {
        for (
          let seatIndex = 0;
          seatIndex < tempSeatLayout[rowIndex].length;
          seatIndex++
        ) {
          const seat = tempSeatLayout[rowIndex][seatIndex];
          if (seat.pendingAction) {
            changes.push({
              seat,
              rowNumber: rowIndex + 1,
              columnNumber: seatIndex + 1,
              action: seat.pendingAction,
            });
          }
        }
      }

      // 변경사항 적용
      for (const change of changes) {
        if (change.action === "create") {
          const success = await createSeat(
            theaterId,
            change.rowNumber,
            change.columnNumber
          );
          if (!success) {
            throw new Error(
              `좌석 ${change.rowNumber}-${change.columnNumber} 생성에 실패했습니다.`
            );
          }
        } else if (change.action === "delete" && change.seat.seatId) {
          console.log(
            `삭제할 좌석 seatId: ${change.seat.seatId}, 위치: ${change.rowNumber}-${change.columnNumber}`
          );
          const success = await deleteSeat(change.seat.seatId);
          if (!success) {
            throw new Error(
              `좌석 ${change.rowNumber}-${change.columnNumber} 삭제에 실패했습니다.`
            );
          }
        } else if (change.action === "delete" && !change.seat.seatId) {
          console.warn(
            `삭제하려는 좌석에 seatId가 없습니다: ${change.rowNumber}-${change.columnNumber}`
          );
        }
      }

      // 저장 후 변경사항을 UI에 반영 (편집 모드 유지)
      const updatedLayout = [...tempSeatLayout];
      for (let rowIndex = 0; rowIndex < updatedLayout.length; rowIndex++) {
        for (
          let seatIndex = 0;
          seatIndex < updatedLayout[rowIndex].length;
          seatIndex++
        ) {
          const seat = updatedLayout[rowIndex][seatIndex];
          if (seat.pendingAction === "delete") {
            // 삭제된 좌석은 빈 공간으로 변경
            updatedLayout[rowIndex][seatIndex] = {
              ...seat,
              seatId: undefined,
              exists: false,
              isAvailable: false,
              pendingAction: undefined,
            };
          } else if (seat.pendingAction === "create") {
            // 생성된 좌석은 일반 좌석으로 변경 (실제 seatId는 다음 로드 시 설정됨)
            updatedLayout[rowIndex][seatIndex] = {
              ...seat,
              exists: true,
              isAvailable: true,
              pendingAction: undefined,
            };
          }
        }
      }

      // 업데이트된 레이아웃 설정
      setTempSeatLayout(updatedLayout);

      // 상영관 목록 새로고침 (백그라운드에서)
      loadTheaters();

      alert(`좌석 배치가 저장되었습니다. (${changes.length}개 변경사항 적용)`);
    } catch (err) {
      setError(
        "좌석 배치 저장 중 오류가 발생했습니다: " +
          (err instanceof Error ? err.message : String(err))
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetSeatLayout = async () => {
    if (!editingSeatLayout) return;

    try {
      setIsLoading(true);

      // 백엔드에서 현재 상태를 다시 로드
      const realLayout = await generateRealSeatLayout(editingSeatLayout);
      setTempSeatLayout(realLayout);
    } catch (error) {
      // 오류 시 앞자리부터 totalSeats만큼 좌석 배치 사용
      const newLayout = generateDefaultSeatLayoutWithCount(
        editingSeatLayout.rows || 10,
        editingSeatLayout.columns || 15,
        editingSeatLayout.totalSeats || 0
      );
      setTempSeatLayout(newLayout);
    } finally {
      setIsLoading(false);
    }
  };

  const getSeatColor = (seat: Seat) => {
    if (seat.pendingAction === "create")
      return "bg-green-500 border-green-400 hover:bg-green-600";
    if (seat.pendingAction === "delete")
      return "bg-red-500 border-red-400 hover:bg-red-600";
    if (!seat.exists) return "bg-gray-100 border-gray-300 hover:bg-gray-200"; // 🔧 빈 좌석
    return "bg-blue-500 border-blue-400 hover:bg-blue-600"; // 기본 좌석
  };

  const getSeatIcon = (seat: Seat) => {
    if (seat.pendingAction === "create") return "✓";
    if (seat.pendingAction === "delete") return "✕";
    if (!seat.exists) return "+"; // 🔧 빈 좌석용
    return "✓";
  };

  // 개별 좌석 생성
  const createSeat = async (
    theaterId: number,
    rowNumber: number,
    columnNumber: number
  ): Promise<boolean> => {
    try {
      const API_BASE_URL =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      const adminToken = localStorage.getItem("admin_token");

      const response = await fetch(`${API_BASE_URL}/admin/seats`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          theaterId,
          rowNumber,
          columnNumber,
        }),
      });

      return response.ok;
    } catch (error) {
      return false;
    }
  };

  // 개별 좌석 삭제
  const deleteSeat = async (seatId: number): Promise<boolean> => {
    try {
      const API_BASE_URL =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      const adminToken = localStorage.getItem("admin_token");

      const response = await fetch(`${API_BASE_URL}/admin/seats/${seatId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });

      return response.ok;
    } catch (error) {
      return false;
    }
  };

  return (
    <AdminAuthGuard>
      <div className="min-h-screen bg-gray-50">
        <AdminHeader />

        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">상영관 관리</h1>
              <p className="text-gray-600">상영관과 좌석 배치를 관리합니다</p>
            </div>

            <Dialog
              open={isCreateDialogOpen}
              onOpenChange={setIsCreateDialogOpen}
            >
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  상영관 등록
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>새 상영관 등록</DialogTitle>
                  <DialogDescription>
                    새로운 상영관 정보를 입력하여 시스템에 등록하세요.
                  </DialogDescription>
                </DialogHeader>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
                    {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="theaterName">상영관명*</Label>
                    <Input
                      id="theaterName"
                      value={theaterForm.theaterName}
                      onChange={(e) =>
                        setTheaterForm({
                          ...theaterForm,
                          theaterName: e.target.value,
                        })
                      }
                      placeholder="상영관명을 입력하세요"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="rows">행 수*</Label>
                      <Input
                        id="rows"
                        type="number"
                        value={theaterForm.rows}
                        onChange={(e) =>
                          setTheaterForm({
                            ...theaterForm,
                            rows: e.target.value,
                          })
                        }
                        placeholder="10"
                        min="1"
                        max="50"
                      />
                    </div>
                    <div>
                      <Label htmlFor="columns">열 수*</Label>
                      <Input
                        id="columns"
                        type="number"
                        value={theaterForm.columns}
                        onChange={(e) =>
                          setTheaterForm({
                            ...theaterForm,
                            columns: e.target.value,
                          })
                        }
                        placeholder="15"
                        min="1"
                        max="50"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={() =>
                      setTheaterForm({
                        theaterName: "",
                        rows: "",
                        columns: "",
                        totalSeats: "",
                      })
                    }
                    disabled={isSaving}
                  >
                    취소
                  </Button>
                  <Button
                    onClick={async () => {
                      await handleAddTheater();
                      setIsCreateDialogOpen(false); // 등록 후 닫기
                    }}
                    disabled={isSaving}
                  >
                    {isSaving && (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    )}
                    등록
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* 검색 */}
          <div className="mb-8">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="상영관명으로 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700">{error}</p>
              <button
                onClick={loadTheaters}
                className="mt-2 text-red-600 underline hover:text-red-700"
              >
                다시 시도
              </button>
            </div>
          )}

          {/* 상영관 목록 */}
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="w-8 h-8 animate-spin" />
              <span className="ml-2">상영관 목록을 불러오는 중...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTheaters.map((theater) => (
                <Card key={theater.theaterId}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center space-x-2">
                        <MapPin className="w-5 h-5 text-blue-500" />
                        <span>{theater.theaterName}</span>
                      </CardTitle>
                      <Badge variant="default">
                        {(theater.totalSeats || 0) > 0 ? "운영중" : "수리중"}
                      </Badge>
                    </div>
                    <CardDescription>
                      총 {theater.totalSeats || 0}석
                      {theater.rows &&
                        theater.columns &&
                        ` | ${theater.rows}행 × ${theater.columns}열`}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {theater.rows && theater.columns && (
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium">행 수:</span>{" "}
                            {theater.rows}행
                          </div>
                          <div>
                            <span className="font-medium">열 수:</span>{" "}
                            {theater.columns}열
                          </div>
                        </div>
                      )}

                      <div className="flex justify-between items-center pt-4 border-t">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={async () => {
                            try {
                              setIsLoading(true);
                              const realLayout = await generateRealSeatLayout(
                                theater
                              );
                              setSelectedTheater({
                                ...theater,
                                seatLayout: realLayout,
                              });
                            } catch (error) {
                              console.error(
                                "Failed to load seat layout:",
                                error
                              );
                              setSelectedTheater(theater);
                            } finally {
                              setIsLoading(false);
                            }
                          }}
                          disabled={isLoading}
                        >
                          <Settings className="w-4 h-4 mr-1" />
                          좌석 배치
                        </Button>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditSeatLayout(theater)}
                          >
                            좌석 편집
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditTheater(theater)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                              handleDeleteTheater(theater.theaterId)
                            }
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!isLoading && filteredTheaters.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                {searchTerm
                  ? "검색 조건에 맞는 상영관이 없습니다."
                  : "등록된 상영관이 없습니다."}
              </p>
            </div>
          )}

          {/* 상영관 수정 모달 */}
          {editingTheater && (
            <Dialog
              open={!!editingTheater}
              onOpenChange={() => setEditingTheater(null)}
            >
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>상영관 정보 수정</DialogTitle>
                  <DialogDescription>
                    상영관 정보를 수정하고 저장하세요.
                  </DialogDescription>
                </DialogHeader>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
                    {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="edit-theaterName">상영관명*</Label>
                    <Input
                      id="edit-theaterName"
                      value={theaterForm.theaterName}
                      onChange={(e) =>
                        setTheaterForm({
                          ...theaterForm,
                          theaterName: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-rows">행 수*</Label>
                      <Input
                        id="edit-rows"
                        type="number"
                        value={theaterForm.rows}
                        onChange={(e) =>
                          setTheaterForm({
                            ...theaterForm,
                            rows: e.target.value,
                          })
                        }
                        placeholder="10"
                        min="1"
                        max="50"
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-columns">열 수*</Label>
                      <Input
                        id="edit-columns"
                        type="number"
                        value={theaterForm.columns}
                        onChange={(e) =>
                          setTheaterForm({
                            ...theaterForm,
                            columns: e.target.value,
                          })
                        }
                        placeholder="15"
                        min="1"
                        max="50"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setEditingTheater(null)}
                    disabled={isSaving}
                  >
                    취소
                  </Button>
                  <Button onClick={handleUpdateTheater} disabled={isSaving}>
                    {isSaving && (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    )}
                    수정
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}

          {/* 좌석 배치 보기 다이얼로그 */}
          {selectedTheater && (
            <Dialog
              open={!!selectedTheater}
              onOpenChange={() => setSelectedTheater(null)}
            >
              <DialogContent className="max-w-4xl">
                <DialogHeader>
                  <DialogTitle>
                    {selectedTheater.theaterName} 좌석 배치
                  </DialogTitle>
                  <DialogDescription>
                    총 {selectedTheater.totalSeats}석
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  {/* 스크린 */}
                  <div className="mb-6">
                    <div className="w-full h-3 bg-gradient-to-r from-gray-400 via-gray-100 to-gray-400 rounded-full shadow-lg border-2 border-gray-300"></div>
                    <div className="text-center text-sm font-medium text-gray-700 mt-2">
                      SCREEN
                    </div>
                  </div>

                  {/* 좌석 배치 */}
                  <div className="space-y-2 bg-gray-900 p-4 rounded-lg">
                    {selectedTheater.seatLayout?.map(
                      (row: Seat[], rowIndex: number) => (
                        <div
                          key={rowIndex}
                          className="flex items-center justify-center space-x-1"
                        >
                          <div className="w-6 text-center text-sm font-bold text-white">
                            {String.fromCharCode(65 + rowIndex)}
                          </div>
                          <div className="flex space-x-1">
                            {row.map((seat: Seat, seatIndex: number) => (
                              <div
                                key={seatIndex}
                                className={`w-6 h-6 rounded text-xs text-white flex items-center justify-center border ${getSeatColor(
                                  seat
                                )}`}
                              >
                                {seat.exists
                                  ? getSeatIcon(seat) || seat.number
                                  : ""}
                              </div>
                            ))}
                          </div>
                          <div className="w-6 text-center text-sm font-bold text-white">
                            {String.fromCharCode(65 + rowIndex)}
                          </div>
                        </div>
                      )
                    )}
                  </div>

                  {/* 범례 */}
                  <div className="mt-4 flex justify-center space-x-4 text-sm">
                    <div className="flex items-center space-x-1">
                      <div className="w-4 h-4 bg-blue-500 border border-blue-400 rounded flex items-center justify-center text-xs">
                        ✓
                      </div>
                      <span>좌석</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-4 h-4 bg-gray-100 border border-gray-300 rounded"></div>
                      <span>빈 공간</span>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}

          {/* 좌석 편집 다이얼로그 */}
          {editingSeatLayout && tempSeatLayout && (
            <Dialog
              open={!!editingSeatLayout}
              onOpenChange={() => setEditingSeatLayout(null)}
            >
              <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingSeatLayout.theaterName} 좌석 편집
                  </DialogTitle>
                  <DialogDescription>
                    개별 좌석을 클릭하여 생성/삭제하세요. 파란색(✓)은 존재하는
                    좌석, 회색(+)은 빈 공간입니다.
                    <br />
                    <strong>좌석 배치:</strong> {editingSeatLayout.rows}행 ×{" "}
                    {editingSeatLayout.columns}열 ={" "}
                    {(editingSeatLayout.rows || 0) *
                      (editingSeatLayout.columns || 0)}
                    개 위치
                    <br />
                    <strong>실제 표시:</strong> {tempSeatLayout?.length || 0}행
                    × {tempSeatLayout?.[0]?.length || 0}열
                    <br />
                    <strong>현재 좌석:</strong>{" "}
                    {tempSeatLayout?.flat().filter((seat) => seat.exists)
                      .length || 0}
                    개 / {editingSeatLayout.totalSeats || 0}개 (등록된 좌석수)
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  {/* 컨트롤 버튼 */}
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleResetSeatLayout}
                      >
                        <RotateCcw className="w-4 h-4 mr-1" />
                        초기화
                      </Button>

                      {currentSeatCount === 0 ? (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={handleFillAllSeats}
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          전체 좌석 복구
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() =>
                            handleDeleteAllSeats(editingSeatLayout.theaterId)
                          }
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          전체 좌석 삭제
                        </Button>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        onClick={() => setEditingSeatLayout(null)}
                      >
                        취소
                      </Button>
                      <Button
                        onClick={handleSaveSeatLayout}
                        disabled={isSaving}
                      >
                        <Save className="w-4 h-4 mr-1" />
                        저장
                      </Button>
                    </div>
                  </div>

                  {/* 스크린 */}
                  <div className="mb-6">
                    <div className="w-full h-3 bg-gradient-to-r from-gray-400 via-gray-100 to-gray-400 rounded-full shadow-lg border-2 border-gray-300"></div>
                    <div className="text-center text-sm font-medium text-gray-700 mt-2">
                      SCREEN
                    </div>
                  </div>

                  {/* 좌석 편집 영역 */}
                  <div className="space-y-2 bg-gray-900 p-4 rounded-lg">
                    {tempSeatLayout.map((row: Seat[], rowIndex: number) => (
                      <div
                        key={rowIndex}
                        className="flex items-center justify-center space-x-1"
                      >
                        <div className="w-6 text-center text-sm font-bold text-white">
                          {String.fromCharCode(65 + rowIndex)}
                        </div>
                        <div className="flex space-x-1">
                          {row.map((seat: Seat, seatIndex: number) => (
                            <button
                              key={seatIndex}
                              className={`w-8 h-8 rounded text-xs text-white flex items-center justify-center border-2 transition-all hover:scale-110 ${getSeatColor(
                                seat
                              )} cursor-pointer`}
                              onClick={() =>
                                handleSeatClick(rowIndex, seatIndex)
                              }
                              title={`${seat.id} - ${
                                seat.pendingAction === "create"
                                  ? "생성 예정"
                                  : seat.pendingAction === "delete"
                                  ? "삭제 예정"
                                  : seat.exists
                                  ? "기존 좌석"
                                  : "빈 공간"
                              } (클릭하여 변경)`}
                            >
                              {seat.exists
                                ? getSeatIcon(seat) || seat.number
                                : ""}
                            </button>
                          ))}
                        </div>
                        <div className="w-6 text-center text-sm font-bold text-white">
                          {String.fromCharCode(65 + rowIndex)}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 편집 범례 */}
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center space-x-2 p-2 bg-blue-50 rounded">
                      <div className="w-6 h-6 bg-blue-500 border-2 border-blue-400 rounded flex items-center justify-center text-xs">
                        ✓
                      </div>
                      <span>기존 좌석</span>
                    </div>
                    <div className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
                      <div className="w-6 h-6 bg-gray-100 border-2 border-gray-300 rounded flex items-center justify-center text-xs">
                        +
                      </div>
                      <span>빈 공간</span>
                    </div>
                    <div className="flex items-center space-x-2 p-2 bg-green-50 rounded">
                      <div className="w-6 h-6 bg-green-500 border-2 border-green-400 rounded flex items-center justify-center text-xs text-white">
                        ✓
                      </div>
                      <span>생성 예정</span>
                    </div>
                    <div className="flex items-center space-x-2 p-2 bg-red-50 rounded">
                      <div className="w-6 h-6 bg-red-500 border-2 border-red-400 rounded flex items-center justify-center text-xs text-white">
                        ✕
                      </div>
                      <span>삭제 예정</span>
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      💡 <strong>편집 방법:</strong> 좌석을 클릭하여 생성/삭제를
                      예약하고, "저장" 버튼을 눌러 변경사항을 적용하세요.
                      <br />
                      <span className="text-green-700">초록색은 생성 예정</span>
                      , <span className="text-red-700">빨간색은 삭제 예정</span>
                      을 의미합니다.
                    </p>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </main>
      </div>
    </AdminAuthGuard>
  );
}
