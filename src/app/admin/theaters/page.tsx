"use client"

import { useState, useEffect } from "react"
import AdminHeader from "@/components/layout/admin-header"
import AdminAuthGuard from "@/components/layout/admin-auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Edit, Trash2, Search, Loader2, MapPin } from "lucide-react"
import { theaterApi } from "@/lib/api"

interface Theater {
  theaterId: number;
  theaterName: string;
  theaterLocation?: string;
  totalSeats?: number;
}

export default function AdminTheatersPage() {
  const [theaters, setTheaters] = useState<Theater[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [editingTheater, setEditingTheater] = useState<Theater | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [theaterForm, setTheaterForm] = useState({
    theaterName: "",
    theaterLocation: "",
    totalSeats: "",
  })

  useEffect(() => {
    loadTheaters()
  }, [])

  const loadTheaters = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const data = await theaterApi.getAllTheaters()
      setTheaters(data || [])
    } catch (err) {
      setError('상영관 목록을 불러오는 중 오류가 발생했습니다.')
      console.error('Load theaters error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredTheaters = theaters.filter((theater) =>
    theater.theaterName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleAddTheater = async () => {
    try {
      setIsSaving(true)
      setError(null)
      
      const theaterData = {
        theaterName: theaterForm.theaterName,
        theaterLocation: theaterForm.theaterLocation,
        totalSeats: theaterForm.totalSeats ? parseInt(theaterForm.totalSeats) : undefined,
      }
      
      await theaterApi.createTheater(theaterData)
      await loadTheaters()
      
      setTheaterForm({
        theaterName: "",
        theaterLocation: "",
        totalSeats: "",
      })
      alert('상영관이 등록되었습니다.')
    } catch (err) {
      setError('상영관 등록 중 오류가 발생했습니다.')
      console.error('Create theater error:', err)
    } finally {
      setIsSaving(false)
    }
  }

  const handleEditTheater = (theater: Theater) => {
    setEditingTheater(theater)
    setTheaterForm({
      theaterName: theater.theaterName,
      theaterLocation: theater.theaterLocation || "",
      totalSeats: theater.totalSeats?.toString() || "",
    })
  }

  const handleUpdateTheater = async () => {
    if (!editingTheater) return
    
    try {
      setIsSaving(true)
      setError(null)
      
      const theaterData = {
        theaterName: theaterForm.theaterName,
        theaterLocation: theaterForm.theaterLocation,
        totalSeats: theaterForm.totalSeats ? parseInt(theaterForm.totalSeats) : undefined,
      }
      
      await theaterApi.updateTheater(editingTheater.theaterId, theaterData)
      await loadTheaters()
      
      setEditingTheater(null)
      setTheaterForm({
        theaterName: "",
        theaterLocation: "",
        totalSeats: "",
      })
      alert('상영관 정보가 수정되었습니다.')
    } catch (err) {
      setError('상영관 수정 중 오류가 발생했습니다.')
      console.error('Update theater error:', err)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteTheater = async (theaterId: number) => {
    if (!confirm('정말로 이 상영관을 삭제하시겠습니까?')) return
    
    try {
      setError(null)
      await theaterApi.deleteTheater(theaterId)
      await loadTheaters()
      alert('상영관이 삭제되었습니다.')
    } catch (err) {
      setError('상영관 삭제 중 오류가 발생했습니다.')
      console.error('Delete theater error:', err)
    }
  }

  return (
    <AdminAuthGuard>
      <div className="min-h-screen bg-gray-50">
        <AdminHeader />

        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">상영관 관리</h1>
              <p className="text-gray-600">상영관 등록, 수정, 삭제를 관리합니다</p>
            </div>

            <Dialog>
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
                      onChange={(e) => setTheaterForm({ ...theaterForm, theaterName: e.target.value })}
                      placeholder="상영관명을 입력하세요"
                    />
                  </div>

                  <div>
                    <Label htmlFor="theaterLocation">위치</Label>
                    <Input
                      id="theaterLocation"
                      value={theaterForm.theaterLocation}
                      onChange={(e) => setTheaterForm({ ...theaterForm, theaterLocation: e.target.value })}
                      placeholder="상영관 위치를 입력하세요 (선택사항)"
                    />
                  </div>

                  <div>
                    <Label htmlFor="totalSeats">총 좌석수</Label>
                    <Input
                      id="totalSeats"
                      type="number"
                      value={theaterForm.totalSeats}
                      onChange={(e) => setTheaterForm({ ...theaterForm, totalSeats: e.target.value })}
                      placeholder="총 좌석수를 입력하세요 (선택사항)"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setTheaterForm({ theaterName: "", theaterLocation: "", totalSeats: "" })}
                    disabled={isSaving}
                  >
                    취소
                  </Button>
                  <Button onClick={handleAddTheater} disabled={isSaving}>
                    {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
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
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-5 h-5 text-blue-500" />
                        <h3 className="text-xl font-bold">{theater.theaterName}</h3>
                      </div>
                      
                      {theater.theaterLocation && (
                        <p className="text-gray-600 text-sm">
                          위치: {theater.theaterLocation}
                        </p>
                      )}
                      
                      {theater.totalSeats && (
                        <p className="text-gray-600 text-sm">
                          총 좌석수: {theater.totalSeats}석
                        </p>
                      )}
                      
                      <div className="flex space-x-2 pt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditTheater(theater)}
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          수정
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteTheater(theater.theaterId)}
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          삭제
                        </Button>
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
            <Dialog>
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
                      onChange={(e) => setTheaterForm({ ...theaterForm, theaterName: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-theaterLocation">위치</Label>
                    <Input
                      id="edit-theaterLocation"
                      value={theaterForm.theaterLocation}
                      onChange={(e) => setTheaterForm({ ...theaterForm, theaterLocation: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-totalSeats">총 좌석수</Label>
                    <Input
                      id="edit-totalSeats"
                      type="number"
                      value={theaterForm.totalSeats}
                      onChange={(e) => setTheaterForm({ ...theaterForm, totalSeats: e.target.value })}
                    />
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
