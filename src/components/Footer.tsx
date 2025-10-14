import { Facebook, Twitter, Instagram, Youtube, Mail } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Separator } from "./ui/separator";

export function Footer() {
  return (
    <footer className="bg-muted/30 border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center">
                <span className="text-white font-bold">D</span>
              </div>
              <span className="font-bold text-lg">DanKook 쇼핑몰</span>
            </div>
            <p className="text-sm text-muted-foreground">
              최고의 품질과 합리적인 가격으로 고객 만족을 실현하는 온라인 쇼핑몰입니다. 
              믿을 수 있는 상품과 빠른 배송으로 쇼핑의 즐거움을 선사합니다.
            </p>
            <div className="flex space-x-2">
              <Button variant="ghost" size="sm">
                <Facebook className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Twitter className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Instagram className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Youtube className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3>고객서비스</h3>
            <nav className="flex flex-col space-y-2">
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                회사소개
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                고객센터
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                자주묻는질문
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                배송정보
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                교환/반품
              </a>
            </nav>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h3>카테고리</h3>
            <nav className="flex flex-col space-y-2">
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                전자제품
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                의류
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                도서
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                홈 & 가든
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                스포츠
              </a>
            </nav>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h3>뉴스레터</h3>
            <p className="text-sm text-muted-foreground">
              최신 할인정보와 신상품 소식을 이메일로 받아보세요.
            </p>
            <div className="flex flex-col space-y-2">
              <div className="flex">
                <Input 
                  placeholder="이메일 주소를 입력하세요" 
                  className="rounded-r-none"
                />
                <Button className="rounded-l-none bg-blue-600 hover:bg-blue-700">
                  <Mail className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                구독시 개인정보처리방침과 이용약관에 동의하게 됩니다.
              </p>
            </div>
          </div>
        </div>

        <Separator className="my-8" />
        
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p className="text-sm text-muted-foreground">
            © 2025 DanKook 쇼핑몰. All rights reserved.
          </p>
          <div className="flex space-x-4 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">개인정보처리방침</a>
            <a href="#" className="hover:text-foreground transition-colors">이용약관</a>
            <a href="#" className="hover:text-foreground transition-colors">쿠키정책</a>
          </div>
        </div>
      </div>
    </footer>
  );
}