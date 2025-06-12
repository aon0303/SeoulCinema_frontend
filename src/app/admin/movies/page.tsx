"use client"

import { useState, useEffect } from "react"
import AdminHeader from "@/components/layout/admin-header"
import AdminAuthGuard from "@/components/layout/admin-auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Edit, Trash2, Search, Loader2 } from "lucide-react"
import { movieApi, genreApi } from "@/lib/api"

interface Movie {
  movieId: number;
  movieName: string;
  directorName: string;
  releaseDate: string;
  viewRating: string;
  runningTime: number;
  coo: string;
  movieDesc: string;
  imageUrl?: string;
  genres?: Array<{genreId: number; genreName: string}>;
  actors?: Array<{actorId: number; actorName: string}>;
}

interface Genre {
  genreId: number;
  genreName: string;
}

export default function AdminMoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([])
  const [genres, setGenres] = useState<Genre[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedGenre, setSelectedGenre] = useState<string>("전체")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [movieForm, setMovieForm] = useState({
    movieName: "",
    directorName: "",
    viewRating: "",
    runningTime: "",
    coo: "",
    releaseDate: "",
    movieDesc: "",
    imageUrl: "",
  })

  const ratings = ["전체 관람가", "12세 이상", "15세 이상", "청소년 관람불가"]

  useEffect(() => {
    loadMovies()
    loadGenres()
  }, [])

  const loadMovies = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const data = await movieApi.getAllMovies()
      setMovies(data || [])
    } catch (err) {
      setError('영화 목록을 불러오는 중 오류가 발생했습니다.')
      console.error('Load movies error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const loadGenres = async () => {
    try {
      const data = await genreApi.getAllGenres()
      setGenres(data || [])
    } catch (err) {
      console.error('Load genres error:', err)
    }
  }

  const filteredMovies = movies.filter((movie) => {
    const matchesSearch = movie.movieName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         movie.directorName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesGenre = selectedGenre === "전체" || 
                        movie.genres?.some(genre => genre.genreName === selectedGenre)
    return matchesSearch && matchesGenre
  })

  const handleAddMovie = async () => {
    try {
      setIsSaving(true)
      setError(null)
      
      const movieData = {
        movieName: movieForm.movieName,
        directorName: movieForm.directorName,
        viewRating: movieForm.viewRating,
        runningTime: parseInt(movieForm.runningTime),
        coo: movieForm.coo,
        releaseDate: movieForm.releaseDate,
        movieDesc: movieForm.movieDesc,
        imageUrl: movieForm.imageUrl || null,
      }
      
      await movieApi.createMovie(movieData)
      await loadMovies() // 목록 새로고침
      
      // 폼 초기화
      setMovieForm({
        movieName: "",
        directorName: "",
        viewRating: "",
        runningTime: "",
        coo: "",
        releaseDate: "",
        movieDesc: "",
        imageUrl: "",
      })
      setIsAddDialogOpen(false)
      alert('영화가 등록되었습니다.')
    } catch (err) {
      setError('영화 등록 중 오류가 발생했습니다.')
      console.error('Create movie error:', err)
    } finally {
      setIsSaving(false)
    }
  }

  const handleEditMovie = (movie: Movie) => {
    setEditingMovie(movie)
    setMovieForm({
      movieName: movie.movieName,
      directorName: movie.directorName,
      viewRating: movie.viewRating,
      runningTime: movie.runningTime.toString(),
      coo: movie.coo,
      releaseDate: movie.releaseDate,
      movieDesc: movie.movieDesc,
      imageUrl: movie.imageUrl || "",
    })
  }

  const handleUpdateMovie = async () => {
    if (!editingMovie) return
    
    try {
      setIsSaving(true)
      setError(null)
      
      const movieData = {
        movieName: movieForm.movieName,
        directorName: movieForm.directorName,
        viewRating: movieForm.viewRating,
        runningTime: parseInt(movieForm.runningTime),
        coo: movieForm.coo,
        releaseDate: movieForm.releaseDate,
        movieDesc: movieForm.movieDesc,
        imageUrl: movieForm.imageUrl || null,
      }
      
      await movieApi.updateMovie(editingMovie.movieId, movieData)
      await loadMovies() // 목록 새로고침
      
      setEditingMovie(null)
      setMovieForm({
        movieName: "",
        directorName: "",
        viewRating: "",
        runningTime: "",
        coo: "",
        releaseDate: "",
        movieDesc: "",
        imageUrl: "",
      })
      alert('영화 정보가 수정되었습니다.')
    } catch (err) {
      setError('영화 수정 중 오류가 발생했습니다.')
      console.error('Update movie error:', err)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteMovie = async (movieId: number) => {
    if (!confirm('정말로 이 영화를 삭제하시겠습니까?')) return
    
    try {
      setError(null)
      await movieApi.deleteMovie(movieId)
      await loadMovies() // 목록 새로고침
      alert('영화가 삭제되었습니다.')
    } catch (err) {
      setError('영화 삭제 중 오류가 발생했습니다.')
      console.error('Delete movie error:', err)
    }
  }

  return (
    <AdminAuthGuard>
      <div className="min-h-screen bg-gray-50">
        <AdminHeader />

        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">영화 관리</h1>
              <p className="text-gray-600">영화 등록, 수정, 삭제를 관리합니다</p>
            </div>

            <Dialog>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  영화 등록
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>새 영화 등록</DialogTitle>
                  <DialogDescription>
                    새로운 영화 정보를 입력하여 시스템에 등록하세요.
                  </DialogDescription>
                </DialogHeader>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
                    {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="movieName">영화 제목*</Label>
                    <Input
                      id="movieName"
                      value={movieForm.movieName}
                      onChange={(e) => setMovieForm({ ...movieForm, movieName: e.target.value })}
                      placeholder="영화 제목을 입력하세요"
                    />
                  </div>

                  <div>
                    <Label htmlFor="directorName">감독*</Label>
                    <Input
                      id="directorName"
                      value={movieForm.directorName}
                      onChange={(e) => setMovieForm({ ...movieForm, directorName: e.target.value })}
                      placeholder="감독명을 입력하세요"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="viewRating">관람등급*</Label>
                      <Select value={movieForm.viewRating} onValueChange={(value) => setMovieForm({ ...movieForm, viewRating: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="관람등급 선택" />
                        </SelectTrigger>
                        <SelectContent>
                          {ratings.map((rating) => (
                            <SelectItem key={rating} value={rating}>
                              {rating}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="runningTime">상영시간(분)*</Label>
                      <Input
                        id="runningTime"
                        value={movieForm.runningTime}
                        onChange={(e) => setMovieForm({ ...movieForm, runningTime: e.target.value })}
                        placeholder="120"
                        type="number"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="coo">제작국가*</Label>
                      <Input
                        id="coo"
                        value={movieForm.coo}
                        onChange={(e) => setMovieForm({ ...movieForm, coo: e.target.value })}
                        placeholder="대한민국"
                      />
                    </div>

                    <div>
                      <Label htmlFor="releaseDate">개봉일*</Label>
                      <Input
                        id="releaseDate"
                        value={movieForm.releaseDate}
                        onChange={(e) => setMovieForm({ ...movieForm, releaseDate: e.target.value })}
                        type="date"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="imageUrl">포스터 URL</Label>
                    <Input
                      id="imageUrl"
                      value={movieForm.imageUrl}
                      onChange={(e) => setMovieForm({ ...movieForm, imageUrl: e.target.value })}
                      placeholder="포스터 이미지 URL (선택사항)"
                    />
                  </div>

                  <div>
                    <Label htmlFor="movieDesc">줄거리*</Label>
                    <Textarea
                      id="movieDesc"
                      value={movieForm.movieDesc}
                      onChange={(e) => setMovieForm({ ...movieForm, movieDesc: e.target.value })}
                      placeholder="영화 줄거리를 입력하세요"
                      rows={4}
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setIsAddDialogOpen(false)}
                    disabled={isSaving}
                  >
                    취소
                  </Button>
                  <Button onClick={handleAddMovie} disabled={isSaving}>
                    {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    등록
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* 검색 및 필터 */}
          <div className="mb-8 space-y-4">
            <div className="flex space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="영화 제목이나 감독으로 검색..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={selectedGenre} onValueChange={setSelectedGenre}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="전체">전체 장르</SelectItem>
                  {genres.map((genre) => (
                    <SelectItem key={genre.genreId} value={genre.genreName}>
                      {genre.genreName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700">{error}</p>
              <button 
                onClick={loadMovies}
                className="mt-2 text-red-600 underline hover:text-red-700"
              >
                다시 시도
              </button>
            </div>
          )}

          {/* 영화 목록 */}
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="w-8 h-8 animate-spin" />
              <span className="ml-2">영화 목록을 불러오는 중...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredMovies.map((movie) => (
                <Card key={movie.movieId} className="overflow-hidden">
                  <div className="aspect-[3/4] bg-gray-200 flex items-center justify-center">
                    {movie.imageUrl ? (
                      <img
                        src={movie.imageUrl}
                        alt={movie.movieName}
                        className="w-full h-full object-cover"
                        onError={() => {
                          // 포스터 로드 실패 시 처리 (필요시 상태 업데이트)
                        }}
                      />
                    ) : (
                      <div className="text-gray-500 text-center">
                        <div className="text-lg font-medium">포스터 없음</div>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-start justify-between">
                      <h3 className="font-bold text-lg line-clamp-2">{movie.movieName}</h3>
                      <Badge variant="secondary">{movie.viewRating}</Badge>
                    </div>
                    <p className="text-sm text-gray-600">감독: {movie.directorName}</p>
                    <p className="text-sm text-gray-600">
                      {movie.runningTime}분 | {movie.coo} | {movie.releaseDate}
                    </p>
                    {movie.genres && movie.genres.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {movie.genres.map((genre) => (
                          <Badge key={genre.genreId} variant="outline" className="text-xs">
                            {genre.genreName}
                          </Badge>
                        ))}
                      </div>
                    )}
                    <p className="text-sm text-gray-600 line-clamp-3">{movie.movieDesc}</p>
                    <div className="flex space-x-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditMovie(movie)}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        수정
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteMovie(movie.movieId)}
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        삭제
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!isLoading && filteredMovies.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                {searchTerm || selectedGenre !== "전체" 
                  ? "검색 조건에 맞는 영화가 없습니다." 
                  : "등록된 영화가 없습니다."}
              </p>
            </div>
          )}

          {/* 영화 수정 모달 */}
          {editingMovie && (
            <Dialog>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>영화 정보 수정</DialogTitle>
                  <DialogDescription>
                    영화 정보를 수정하고 저장하세요.
                  </DialogDescription>
                </DialogHeader>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
                    {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="edit-movieName">영화 제목*</Label>
                    <Input
                      id="edit-movieName"
                      value={movieForm.movieName}
                      onChange={(e) => setMovieForm({ ...movieForm, movieName: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-directorName">감독*</Label>
                    <Input
                      id="edit-directorName"
                      value={movieForm.directorName}
                      onChange={(e) => setMovieForm({ ...movieForm, directorName: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-viewRating">관람등급*</Label>
                      <Select value={movieForm.viewRating} onValueChange={(value) => setMovieForm({ ...movieForm, viewRating: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ratings.map((rating) => (
                            <SelectItem key={rating} value={rating}>
                              {rating}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="edit-runningTime">상영시간(분)*</Label>
                      <Input
                        id="edit-runningTime"
                        value={movieForm.runningTime}
                        onChange={(e) => setMovieForm({ ...movieForm, runningTime: e.target.value })}
                        type="number"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-coo">제작국가*</Label>
                      <Input
                        id="edit-coo"
                        value={movieForm.coo}
                        onChange={(e) => setMovieForm({ ...movieForm, coo: e.target.value })}
                      />
                    </div>

                    <div>
                      <Label htmlFor="edit-releaseDate">개봉일*</Label>
                      <Input
                        id="edit-releaseDate"
                        value={movieForm.releaseDate}
                        onChange={(e) => setMovieForm({ ...movieForm, releaseDate: e.target.value })}
                        type="date"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="edit-imageUrl">포스터 URL</Label>
                    <Input
                      id="edit-imageUrl"
                      value={movieForm.imageUrl}
                      onChange={(e) => setMovieForm({ ...movieForm, imageUrl: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-movieDesc">줄거리*</Label>
                    <Textarea
                      id="edit-movieDesc"
                      value={movieForm.movieDesc}
                      onChange={(e) => setMovieForm({ ...movieForm, movieDesc: e.target.value })}
                      rows={4}
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setEditingMovie(null)}
                    disabled={isSaving}
                  >
                    취소
                  </Button>
                  <Button onClick={handleUpdateMovie} disabled={isSaving}>
                    {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    수정
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </main>
      </div>
    </AdminAuthGuard>
  )
}
