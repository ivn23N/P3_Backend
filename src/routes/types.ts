export interface RegisterBody {
  username: string
  email: string
  password: string
}

export interface LoginBody {
  email: string
  password: string
}

export interface CreateProductBody {
  name: string
  description?: string
  price: number
  stock: number
}

export interface AddToCartBody {
  productId: string
  quantity: number
}
