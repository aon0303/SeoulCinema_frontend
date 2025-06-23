"use client";

import { useState, useEffect } from "react";
import AdminHeader from "@/components/layout/admin-header";
import AdminAuthGuard from "@/components/layout/admin-auth-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Edit, Trash2, Search, Loader2 } from "lucide-react";
import { genreApi } from "@/lib/api";

interface Genre {
  genreId: number;
  genreName: string;
}

export default function AdminGenresPage() {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingGenre, setEditingGenre] = useState<Genre | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [genreForm, setGenreForm] = useState({
    genreName: "",
  });

  useEffect(() => {
    loadGenres();
  }, []);

  const loadGenres = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await genreApi.getAllGenres();
      setGenres(data || []);
    } catch (err) {
      setError("장르 목록을 불러오는 중 오류가 발생했습니다.");
      console.error("Load genres error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredGenres = genres.filter((genre) =>
    genre.genreName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddGenre = async () => {
    try {
      setIsSaving(true);
      setError(null);

      await genreApi.createGenre(genreForm);
      await loadGenres();

      setGenreForm({ genreName: "" });
      setIsAddDialogOpen(false);
      alert("장르가 등록되었습니다.");
    } catch (err) {
      setError("장르 등록 중 오류가 발생했습니다.");
      console.error("Create genre error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditGenre = (genre: Genre) => {
    setEditingGenre(genre);
    setGenreForm({ genreName: genre.genreName });
  };

  const handleUpdateGenre = async () => {
    if (!editingGenre) return;

    try {
      setIsSaving(true);
      setError(null);

      await genreApi.updateGenre(editingGenre.genreId, genreForm);
      await loadGenres();

      setEditingGenre(null);
      setGenreForm({ genreName: "" });
      alert("장르 정보가 수정되었습니다.");
    } catch (err) {
      setError("장르 수정 중 오류가 발생했습니다.");
      console.error("Update genre error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteGenre = async (genreId: number) => {
    if (!confirm("정말로 이 장르를 삭제하시겠습니까?")) return;

    try {
      setError(null);
      await genreApi.deleteGenre(genreId);
      await loadGenres();
      alert("장르가 삭제되었습니다.");
    } catch (err) {
      setError("장르 삭제 중 오류가 발생했습니다.");
      console.error("Delete genre error:", err);
    }
  };

  return (
    <AdminAuthGuard>
      <div className="min-h-screen bg-gray-50">
        <AdminHeader />

        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">장르 관리</h1>
              <p className="text-gray-600">영화 장르를 관리합니다</p>
            </div>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  장르 등록
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>새 장르 등록</DialogTitle>
                  <DialogDescription>
                    새로운 장르를 시스템에 등록하세요.
                  </DialogDescription>
                </DialogHeader>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
                    {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="genreName">장르명*</Label>
                    <Input
                      id="genreName"
                      value={genreForm.genreName}
                      onChange={(e) =>
                        setGenreForm({ genreName: e.target.value })
                      }
                      placeholder="장르명을 입력하세요"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setGenreForm({ genreName: "" })}
                    disabled={isSaving}
                  >
                    취소
                  </Button>
                  <Button onClick={handleAddGenre} disabled={isSaving}>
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
                placeholder="장르명으로 검색..."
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
                onClick={loadGenres}
                className="mt-2 text-red-600 underline hover:text-red-700"
              >
                다시 시도
              </button>
            </div>
          )}

          {/* 장르 목록 */}
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="w-8 h-8 animate-spin" />
              <span className="ml-2">장르 목록을 불러오는 중...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredGenres.map((genre) => (
                <Card key={genre.genreId}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">
                        {genre.genreName}
                      </h3>
                      <div className="flex space-x-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditGenre(genre)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteGenre(genre.genreId)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!isLoading && filteredGenres.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                {searchTerm
                  ? "검색 조건에 맞는 장르가 없습니다."
                  : "등록된 장르가 없습니다."}
              </p>
            </div>
          )}

          {/* 장르 수정 모달 */}
          {editingGenre && (
            <Dialog
              open={!!editingGenre}
              onOpenChange={(open) => {
                if (!open) {
                  setEditingGenre(null);
                  setGenreForm({ genreName: "" });
                }
              }}
            >
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>장르 정보 수정</DialogTitle>
                  <DialogDescription>
                    장르 정보를 수정하고 저장하세요.
                  </DialogDescription>
                </DialogHeader>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
                    {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="edit-genreName">장르명*</Label>
                    <Input
                      id="edit-genreName"
                      value={genreForm.genreName}
                      onChange={(e) =>
                        setGenreForm({ genreName: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 mt-6">
                  <Button onClick={handleUpdateGenre} disabled={isSaving}>
                    {isSaving && (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    )}
                    수정
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </main>
      </div>
    </AdminAuthGuard>
  );
}
