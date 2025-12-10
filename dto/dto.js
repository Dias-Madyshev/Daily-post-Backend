class UserDto {
  constructor(model) {
    this.id = model.id
    this.nickname = model.nickname
    this.username = model.username
    this.isactivated = model.isactivated
  }
}
export default UserDto
