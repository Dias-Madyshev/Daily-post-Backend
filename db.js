import pkg from "pg";
const {Pool}=pkg

const pool =new Pool ({
    user:"dias",
    password:"Madyshev001",
    host:"localhost",
    port:5432,
    database:"node_pgsql"
})

export default pool  


