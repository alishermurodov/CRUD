export type IUser = {
    id: number
    name: string
    image: string
}

export type ITask = {
  id: number
  todo: string
  completed: boolean
  userId: number
  deadline: string
  priority: string
  stack: string
  order: any
  user: IUser
}