"use client"

import { useState, useEffect } from "react"
import AdminHeader from "@/components/layout/admin-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Search, Eye, Edit, Trash2, UserPlus, Gift, Send, Users, Loader2, AlertCircle } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { userApi, couponApi, levelApi } from "@/lib/api"

// 백엔드 CustomerResponse 구조와 정확히 일치하는 인터페이스
interface User {
  customerId: number
  customerInputId: string
  customerName: string
  phone: string
  birthDate: string // ISO 날짜 문자열 (LocalDate -> String 변환)
  joinDate: string // ISO 날짜 문자열
  authority: string // "A" (Admin), "M" (Member), "G" (Guest)
  points: number
  level: {
    levelId: number
    levelName: string
  } | null
}

interface Coupon {
  couponId: number
  couponName: string
  couponDescription?: string
  startDate?: string
  endDate?: string
}

interface Level {
  levelId: number
  levelName: string
  rewardRate: number // Double 타입이 number로 매핑됨
}



export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null) // 특정 액션 로딩 상태
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedGrade, setSelectedGrade] = useState("전체")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isIssueCouponDialogOpen, setIsIssueCouponDialogOpen] = useState(false)
  const [selectedUserForCoupon, setSelectedUserForCoupon] = useState<User | null>(null)
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([])
  const [availableLevels, setAvailableLevels] = useState<Level[]>([])
  const [selectedCouponId, setSelectedCouponId] = useState<string>("")
  const [couponQuantity, setCouponQuantity] = useState(1)

  const [editForm, setEditForm] = useState({
    customerName: "",
    phone: "",
    birthDate: "",
  })

  // 사용자 목록 로드
  const loadUsers = async () => {
    setLoading(true)
    setError(null)
    try {
      const usersData = await userApi.getAllUsers()
      // 백엔드 응답을 프론트엔드 형식에 맞게 최소한의 변환
      const formattedUsers: User[] = usersData.map((user: any) => ({
        customerId: user.customerId,
        customerInputId: user.customerInputId,
        customerName: user.customerName,
        phone: user.phone,
        birthDate: user.birthDate,
        joinDate: user.joinDate,
        authority: user.authority,
        points: user.points || 0,
        level: user.level || null
      }))
      setUsers(formattedUsers)
    } catch (err) {
      console.error('Failed to load users:', err)
      setError('사용자 목록을 불러오는데 실패했습니다. 네트워크 연결을 확인하고 다시 시도해주세요.')
    } finally {
      setLoading(false)
    }
  }

  // 쿠폰 목록 로드
  const loadCoupons = async () => {
    try {
      const couponsData = await couponApi.getAllCoupons()
      setAvailableCoupons(couponsData || [])
    } catch (err) {
      console.error('Failed to load coupons:', err)
      // 쿠폰 로드 실패는 치명적이지 않으므로 에러 상태는 설정하지 않음
    }
  }

  // 등급 목록 로드
  const loadLevels = async () => {
    try {
      const levelsData = await levelApi.getAllLevels()
      setAvailableLevels(levelsData || [])
    } catch (err) {
      console.error('Failed to load levels:', err)
      // 등급 로드 실패는 치명적이지 않으므로 에러 상태는 설정하지 않음
    }
  }

  useEffect(() => {
    loadUsers()
    loadCoupons()
    loadLevels()
  }, [])

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.customerInputId.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesGrade = selectedGrade === "전체" || user.level?.levelName === selectedGrade
    return matchesSearch && matchesGrade
  })

  const handleViewUser = (user: User) => {
    setSelectedUser(user)
  }

  const handleEditUser = (user: User) => {
    setEditingUser(user)
    setEditForm({
      customerName: user.customerName,
      phone: user.phone,
      birthDate: user.birthDate,
    })
    setIsEditDialogOpen(true)
  }

  const handleUpdateUser = async () => {
    if (!editingUser) return
    
    setActionLoading('update-user')
    try {
      await userApi.updateUser(editingUser.customerInputId, editForm)
      await loadUsers()
      setIsEditDialogOpen(false)
      setEditingUser(null)
      // 성공 피드백은 UI 업데이트로 대체 (alert 대신)
    } catch (err) {
      console.error('Failed to update user:', err)
      setError('회원 정보 수정에 실패했습니다. 입력한 정보를 확인하고 다시 시도해주세요.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDeleteUser = (customerInputId: string) => {
    if (confirm("주의: 이 회원을 삭제하면 관련된 모든 데이터(리뷰, 티켓, 결제내역, 카드, 쿠폰 등)도 함께 삭제됩니다. 계속 진행하시겠습니까?")) {
      setActionLoading(`delete-${customerInputId}`);
      userApi.deleteUser(customerInputId)
        .then(() => {
          loadUsers();
          // 성공 메시지 표시
          const successMessage = "회원과 관련된 모든 데이터가 성공적으로 삭제되었습니다.";
          alert(successMessage);
        })
        .catch((err) => {
          console.error('Failed to delete user:', err);
          setError(`회원 삭제에 실패했습니다: ${err instanceof Error ? err.message : '알 수 없는 오류'}`);
        })
        .finally(() => {
          setActionLoading(null);
        });
    }
  }

  const handleChangeGrade = async (customerInputId: string, newLevelId: number) => {
    setActionLoading(`grade-${customerInputId}`)
    try {
      await userApi.updateUserLevelDirect(customerInputId, newLevelId)
      await loadUsers()
      
      const newLevel = availableLevels.find(level => level.levelId === newLevelId)
      // 성공 피드백은 UI 업데이트로 대체
    } catch (err) {
      console.error('Failed to change user grade:', err)
      setError(`등급 변경에 실패했습니다: ${err instanceof Error ? err.message : '알 수 없는 오류'}`)
    } finally {
      setActionLoading(null)
    }
  }

  const handleIssueCoupon = async () => {
    if (!selectedUserForCoupon || !selectedCouponId) {
      setError("회원과 쿠폰을 모두 선택해주세요.")
      return
    }

    setActionLoading('issue-coupon')
    try {
      await userApi.issueCouponToUser(selectedUserForCoupon.customerInputId, parseInt(selectedCouponId))
      setIsIssueCouponDialogOpen(false)
      setSelectedUserForCoupon(null)
      setSelectedCouponId("")
      // 성공 피드백은 다이얼로그 닫힘으로 대체
    } catch (err) {
      console.error('Failed to issue coupon:', err)
      setError(`쿠폰 발급에 실패했습니다: ${err instanceof Error ? err.message : '알 수 없는 오류'}`)
    } finally {
      setActionLoading(null)
    }
  }

  const renderEmptyState = () => (
    <div className="text-center py-12">
      <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">회원 정보</h3>
      <p className="text-gray-500 mb-4">
        {searchTerm ? '검색 조건에 맞는 회원이 없습니다.' : '등록된 회원이 없습니다.'}
      </p>
      <p className="text-sm text-gray-400">
        개별 회원에 대한 쿠폰 발급 및 등급 관리는 각 회원 카드에서 직접 관리할 수 있습니다.
      </p>
    </div>
  )

  const uniqueGrades = ["전체", ...Array.from(new Set(availableLevels.map(level => level.levelName).filter(Boolean)))]

  return (
    <div className="min-h-screen bg-gray-50">
              <AdminHeader />

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">회원 관리</h1>
            <p className="text-gray-600">회원 정보와 등급을 관리합니다</p>
          </div>

          <Button onClick={() => setError("회원 등록 기능은 추후 구현 예정입니다.")}>
            <UserPlus className="w-4 h-4 mr-2" />
            회원 등록
          </Button>
        </div>

        {/* 검색 및 필터 */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="이름 또는 ID로 검색..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {uniqueGrades.map((grade) => (
                    <SelectItem key={grade} value={grade}>
                      {grade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* 오류 표시 */}
        {error && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="text-red-800">{error}</span>
                </div>
              <Button 
                variant="outline"
                size="sm"
                  onClick={() => setError(null)}
              >
                  닫기
              </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 로딩 상태 */}
        {loading && (
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin mr-2" />
                <span>사용자 목록을 불러오는 중...</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 회원 목록 또는 빈 상태 */}
        {!loading && (
          <div className="grid gap-4">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <Card key={user.customerInputId}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                          <span className="font-semibold">{user.customerName[0]}</span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{user.customerName}</h3>
                          <p className="text-gray-600">{user.customerInputId}</p>
                          <div className="flex items-center space-x-2 mt-1">
                              {user.level && (
                                <Badge>
                                  {user.level.levelName}
                                </Badge>
                              )}
                              <Badge variant="secondary">
                                {user.authority}
                              </Badge>
                            <span className="text-sm text-gray-500">포인트: {user.points.toLocaleString()}P</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm text-gray-600 mb-2">
                          <div>가입일: {new Date(user.joinDate).toLocaleDateString()}</div>
                          <div>전화번호: {user.phone}</div>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedUserForCoupon(user)
                              setIsIssueCouponDialogOpen(true)
                            }}
                            disabled={!!actionLoading}
                          >
                            <Gift className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => handleViewUser(user)}
                            disabled={!!actionLoading}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => handleEditUser(user)}
                            disabled={!!actionLoading}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive" 
                            onClick={() => handleDeleteUser(user.customerInputId)}
                            disabled={!!actionLoading}
                          >
                            {actionLoading === `delete-${user.customerInputId}` ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* 등급 변경 */}
                    <div className="mt-4 pt-4 border-t flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium">등급 변경:</span>
                        <Select 
                          value={user.level?.levelId?.toString() || ""} 
                          onValueChange={(value) => handleChangeGrade(user.customerInputId, parseInt(value))}
                          disabled={actionLoading === `grade-${user.customerInputId}` || !!actionLoading}
                        >
                          <SelectTrigger className="w-32">
                            {actionLoading === `grade-${user.customerInputId}` ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                            <SelectValue />
                            )}
                          </SelectTrigger>
                          <SelectContent>
                            {availableLevels.map((level) => (
                              <SelectItem key={level.levelId} value={level.levelId.toString()}>
                                {level.levelName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              renderEmptyState()
            )}
          </div>
        )}

        {/* 회원 상세 정보 다이얼로그 */}
        {selectedUser && (
          <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>회원 상세 정보</DialogTitle>
                <DialogDescription>{selectedUser.customerName}님의 상세 정보입니다</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">기본 정보</h4>
                    <div className="space-y-2 text-sm">
                      <div>이름: {selectedUser.customerName}</div>
                      <div>ID: {selectedUser.customerInputId}</div>
                      <div>휴대폰: {selectedUser.phone}</div>
                      <div>생년월일: {new Date(selectedUser.birthDate).toLocaleDateString()}</div>
                      <div>가입일: {new Date(selectedUser.joinDate).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">계정 현황</h4>
                    <div className="space-y-2 text-sm">
                      <div>회원 등급: {selectedUser.level?.levelName || '없음'}</div>
                      <div>권한: {selectedUser.authority}</div>
                      <div>보유 포인트: {selectedUser.points.toLocaleString()}P</div>
                    </div>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* 회원 정보 수정 다이얼로그 */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>회원 정보 수정</DialogTitle>
              <DialogDescription>
                {editingUser?.customerName}님의 정보를 수정합니다
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div>
                <Label htmlFor="edit-name">이름</Label>
                <Input
                  id="edit-name"
                  value={editForm.customerName}
                  onChange={(e) => setEditForm({ ...editForm, customerName: e.target.value })}
                  disabled={actionLoading === 'update-user'}
                />
              </div>
              <div>
                <Label htmlFor="edit-phone">전화번호</Label>
                <Input
                  id="edit-phone"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  placeholder="010-1234-5678"
                  disabled={actionLoading === 'update-user'}
                />
              </div>
              <div>
                <Label htmlFor="edit-birthDate">생년월일</Label>
                <Input
                  id="edit-birthDate"
                  type="date"
                  value={editForm.birthDate}
                  onChange={(e) => setEditForm({ ...editForm, birthDate: e.target.value })}
                  disabled={actionLoading === 'update-user'}
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsEditDialogOpen(false)
                  setEditingUser(null)
                }}
                disabled={actionLoading === 'update-user'}
              >
                취소
              </Button>
              <Button 
                onClick={handleUpdateUser}
                disabled={actionLoading === 'update-user'}
              >
                {actionLoading === 'update-user' && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                수정
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* 개별 쿠폰 발급 다이얼로그 */}
        {selectedUserForCoupon && (
          <Dialog open={isIssueCouponDialogOpen} onOpenChange={setIsIssueCouponDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>쿠폰 발급</DialogTitle>
                <DialogDescription>{selectedUserForCoupon.customerName}님에게 쿠폰을 발급합니다</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium mb-2">발급 대상 회원</h4>
                  <div className="text-sm space-y-1">
                    <div>이름: {selectedUserForCoupon.customerName}</div>
                    <div>ID: {selectedUserForCoupon.customerInputId}</div>
                    <div>등급: {selectedUserForCoupon.level?.levelName || '없음'}</div>
                    <div>포인트: {selectedUserForCoupon.points.toLocaleString()}P</div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="coupon-select">발급할 쿠폰</Label>
                  <Select 
                    value={selectedCouponId} 
                    onValueChange={setSelectedCouponId}
                    disabled={actionLoading === 'issue-coupon'}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="쿠폰을 선택하세요" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableCoupons.map((coupon) => (
                        <SelectItem key={coupon.couponId} value={coupon.couponId.toString()}>
                          {coupon.couponName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="quantity">발급 수량</Label>
                  <Input 
                    id="quantity" 
                    type="number" 
                    value={couponQuantity}
                    onChange={(e) => setCouponQuantity(parseInt(e.target.value))}
                    min="1" 
                    max="10" 
                    disabled={actionLoading === 'issue-coupon'}
                  />
                </div>


              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsIssueCouponDialogOpen(false)
                    setSelectedUserForCoupon(null)
                    setSelectedCouponId("")
                  }}
                  disabled={actionLoading === 'issue-coupon'}
                >
                  취소
                </Button>
                <Button 
                  onClick={handleIssueCoupon}
                  disabled={actionLoading === 'issue-coupon'}
                >
                  {actionLoading === 'issue-coupon' ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                  <Send className="w-4 h-4 mr-2" />
                  )}
                  발급
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}


      </main>
    </div>
  )
}

