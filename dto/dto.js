class UserDto {
  constructor(model) {
    this.id = model.id
    this.username = model.username
    this.isactivated = model.isactivated
  }
}
export default UserDto
