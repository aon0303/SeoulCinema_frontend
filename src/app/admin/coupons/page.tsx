"use client"

import { useState, useEffect } from "react"
import AdminHeader from "@/components/layout/admin-header"
import AdminAuthGuard from "@/components/layout/admin-auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Edit, Trash2, Search, Loader2, Gift } from "lucide-react"
import { couponApi } from "@/lib/api"

interface Coupon {
  couponId: number;
  couponName: string;
  couponDescription?: string;
  startDate?: string;
  endDate?: string;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [couponForm, setCouponForm] = useState({
    couponName: "",
    couponDescription: "",
    startDate: "",
    endDate: "",
  })

  const handleLogout = () => {
    localStorage.removeItem('admin_token')
    window.location.href = '/admin/login'
  }

  useEffect(() => {
    loadCoupons()
  }, [])

  const loadCoupons = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const data = await couponApi.getAllCoupons()
      setCoupons(data || [])
    } catch (err) {
      setError('쿠폰 목록을 불러오는 중 오류가 발생했습니다.')
      console.error('Load coupons error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredCoupons = coupons.filter((coupon) => {
    return coupon.couponName.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const handleAddCoupon = async () => {
    if (!couponForm.couponName.trim()) {
      alert('쿠폰명을 입력해주세요.')
      return
    }

    try {
      setIsSaving(true)
      setError(null)
      
      await couponApi.createCoupon(couponForm)
      await loadCoupons()
      
    setCouponForm({
        couponName: "",
        couponDescription: "",
        startDate: "",
        endDate: "",
    })
    setIsAddDialogOpen(false)
      alert('쿠폰이 등록되었습니다.')
    } catch (err) {
      setError('쿠폰 등록 중 오류가 발생했습니다.')
      console.error('Create coupon error:', err)
    } finally {
      setIsSaving(false)
    }
  }

  const handleEditCoupon = (coupon: Coupon) => {
    setEditingCoupon(coupon)
    setCouponForm({
      couponName: coupon.couponName,
      couponDescription: coupon.couponDescription || "",
      startDate: coupon.startDate || "",
      endDate: coupon.endDate || "",
    })
  }

  const handleUpdateCoupon = async () => {
    if (!editingCoupon) return
    
    try {
      setIsSaving(true)
      setError(null)
      
      await couponApi.updateCoupon(editingCoupon.couponId, couponForm)
      await loadCoupons()
      
    setEditingCoupon(null)
    setCouponForm({
        couponName: "",
        couponDescription: "",
        startDate: "",
        endDate: "",
      })
      alert('쿠폰이 수정되었습니다.')
    } catch (err) {
      setError('쿠폰 수정 중 오류가 발생했습니다.')
      console.error('Update coupon error:', err)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteCoupon = async (couponId: number) => {
    if (!confirm('이 쿠폰을 삭제하시겠습니까?')) return
    
    try {
      setError(null)
      await couponApi.deleteCoupon(couponId)
      await loadCoupons()
      alert('쿠폰이 삭제되었습니다.')
    } catch (err) {
      setError('쿠폰 삭제 중 오류가 발생했습니다.')
      console.error('Delete coupon error:', err)
    }
  }

  const isExpired = (endDate?: string) => {
    if (!endDate) return false
    return new Date(endDate) < new Date()
  }

  const isActive = (startDate?: string, endDate?: string) => {
    if (!startDate || !endDate) return false
    const now = new Date()
    return new Date(startDate) <= now && new Date(endDate) >= now
  }

  const getStatusBadge = (coupon: Coupon) => {
    if (isExpired(coupon.endDate)) {
      return <Badge variant="secondary">만료</Badge>
    } else if (isActive(coupon.startDate, coupon.endDate)) {
      return <Badge className="bg-green-500">활성</Badge>
    } else {
      return <Badge variant="outline">대기</Badge>
    }
  }

  return (
    <AdminAuthGuard>
      <div className="min-h-screen bg-gray-50">
        <AdminHeader />

        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">쿠폰 관리</h1>
              <p className="text-gray-600">쿠폰 등록, 수정, 삭제를 관리합니다</p>
            </div>

            <Dialog>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    쿠폰 등록
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>새 쿠폰 등록</DialogTitle>
                    <DialogDescription>새로운 쿠폰 정보를 입력해주세요</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div>
                    <Label htmlFor="couponName">쿠폰명*</Label>
                      <Input
                      id="couponName"
                      value={couponForm.couponName}
                      onChange={(e) => setCouponForm({ ...couponForm, couponName: e.target.value })}
                      placeholder="쿠폰명을 입력하세요"
                      />
                    </div>

                    <div>
                    <Label htmlFor="couponDescription">설명</Label>
                      <Textarea
                      id="couponDescription"
                      value={couponForm.couponDescription}
                      onChange={(e) => setCouponForm({ ...couponForm, couponDescription: e.target.value })}
                        rows={2}
                      placeholder="쿠폰 설명을 입력하세요 (선택사항)"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                      <Label htmlFor="startDate">시작일</Label>
                        <Input
                        id="startDate"
                          type="date"
                        value={couponForm.startDate}
                        onChange={(e) => setCouponForm({ ...couponForm, startDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="endDate">종료일</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={couponForm.endDate}
                        onChange={(e) => setCouponForm({ ...couponForm, endDate: e.target.value })}
                      />
                    </div>
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2">
                  <Button onClick={handleAddCoupon} disabled={isSaving}>
                    {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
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

          {/* 검색 */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="쿠폰명으로 검색..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 쿠폰 목록 */}
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="w-8 h-8 animate-spin" />
              <span className="ml-2">쿠폰 목록을 불러오는 중...</span>
            </div>
          ) : (
          <div className="grid gap-4">
            {filteredCoupons.map((coupon) => (
                <Card key={coupon.couponId}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                        <Gift className="w-6 h-6 text-red-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold text-lg">{coupon.couponName}</h3>
                            {getStatusBadge(coupon)}
                          </div>
                          <p className="text-gray-600 mb-2">{coupon.couponDescription}</p>
                          <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                          <div>
                              <span className="font-medium">유효기간:</span> {coupon.startDate} ~ {coupon.endDate}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button size="sm" variant="outline" onClick={() => handleEditCoupon(coupon)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteCoupon(coupon.couponId)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
              
              {filteredCoupons.length === 0 && !isLoading && (
                <div className="text-center py-12">
                  <Gift className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">
                    {searchTerm ? '검색 결과가 없습니다.' : '등록된 쿠폰이 없습니다.'}
                  </p>
                </div>
              )}
          </div>
          )}

          {/* 쿠폰 수정 다이얼로그 */}
          {editingCoupon && (
            <Dialog>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>쿠폰 정보 수정</DialogTitle>
                  <DialogDescription>쿠폰 정보를 수정해주세요</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div>
                    <Label htmlFor="edit-couponName">쿠폰명*</Label>
                    <Input
                      id="edit-couponName"
                      value={couponForm.couponName}
                      onChange={(e) => setCouponForm({ ...couponForm, couponName: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-couponDescription">설명</Label>
                    <Textarea
                      id="edit-couponDescription"
                      value={couponForm.couponDescription}
                      onChange={(e) => setCouponForm({ ...couponForm, couponDescription: e.target.value })}
                      rows={2}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-startDate">시작일</Label>
                      <Input
                        id="edit-startDate"
                        type="date"
                        value={couponForm.startDate}
                        onChange={(e) => setCouponForm({ ...couponForm, startDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-endDate">종료일</Label>
                      <Input
                        id="edit-endDate"
                        type="date"
                        value={couponForm.endDate}
                        onChange={(e) => setCouponForm({ ...couponForm, endDate: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setEditingCoupon(null)}>
                    취소
                  </Button>
                  <Button onClick={handleUpdateCoupon} disabled={isSaving}>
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
