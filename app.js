const express = require('express')
const path = require('path')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const format = require('date-fns/format')
const isMatch = require('date-fns/isMatch')
const isValid = require('date-fns/isValid')

const app = express()
app.use(express.json())
const dbPath = path.join(__dirname, 'todoApplication.db')

let db = null

const initializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('Server Running at http://localhost:3000/')
    })
  } catch (e) {
    console.log(`DB Error: ${e.message}`)
    process.exit(1)
  }
}
initializeDBAndServer()

//GET API for Different Scenarios
const hasPriorityAndStatusProperties = requestQuery => {
  return (
    requestQuery.priority !== undefined && requestQuery.status !== undefined
  )
}

const hasPriorityProperty = requestQuery => {
  return requestQuery.priority !== undefined
}

const hasStatusProperty = requestQuery => {
  return requestQuery.status !== undefined
}

const hasCategoryAndStatusProperties = requestQuery => {
  return (
    requestQuery.category !== undefined && requestQuery.status !== undefined
  )
}

const hasCategoryAndPriorityProperties = requestQuery => {
  return (
    requestQuery.category !== undefined && requestQuery.priority !== undefined
  )
}

const hasSearchProperty = requestQuery => {
  return requestQuery.search_q !== undefined
}
const hasCategoryProperty = requestQuery => {
  return requestQuery.category !== undefined
}

const outPutResult = dbObject => {
  return {
    id: dbObject.id,
    todo: dbObject.todo,
    priority: dbObject.priority,
    category: dbObject.category,
    status: dbObject.status,
    dueDate: dbObject.due_date,
  }
}

//Get Todos API
app.get('/todos/', async (request, response) => {
  let data = null
  let getTodosQuery = ''
  const {search_q = '', priority, status, category} = request.query

  switch (true) {
    case hasPriorityAndStatusProperties(request.query): //if this is true then below query is taken in the code
      if (priority === 'HIGH' || priority === 'MEDIUM' || priority === 'LOW') {
        if (
          status === 'TO DO' ||
          status === 'IN PROGRESS' ||
          status === 'DONE'
        ) {
          getTodosQuery = `
                    SELECT
                        *
                    FROM
                        todo 
                    WHERE
                      todo LIKE '%${search_q}%' AND
                      status = '${status}' 
                      AND priority = '${priority}';`
          data = await db.all(getTodosQuery)
          response.send(data.map(eachItem => outPutResult(eachItem)))
        } else {
          response.status(400)
          response.send('Invalid Todo Status')
        }
      } else {
        response.status('Invalid Todo Priority')
      }

      break

    case hasCategoryAndStatusProperties(request.query):
      if (
        category === 'WORK' ||
        category === 'HOME' ||
        category === 'LEARNING'
      ) {
        if (
          status === 'TO DO' ||
          status === 'IN PROGRESS' ||
          status === 'DONE'
        ) {
          getTodosQuery = `
                    SELECT
                        *
                    FROM
                        todo 
                    WHERE
                      todo LIKE '%${search_q}%' AND
                      status = '${status}' 
                      AND category = '${category}';`
          data = await db.all(getTodosQuery)
          response.send(data.map(eachItem => outPutResult(eachItem)))
        } else {
          response.status(400)
          response.send('Invalid Todo Status')
        }
      } else {
        response.status(400)
        response.send('Invalid Todo Category')
      }

      break

    case hasCategoryAndPriorityProperties(request.query):
      if (
        category === 'WORK' ||
        category === 'HOME' ||
        category === 'LEARNING'
      ) {
        if (
          priority === 'HIGH' ||
          priority === 'MEDIUM' ||
          priority === 'LOW'
        ) {
          getTodosQuery = `
                    SELECT
                        *
                    FROM
                        todo 
                    WHERE
                      todo LIKE '%${search_q}%' AND
                      priority = '${priority}' 
                      AND category = '${category}';`
          data = await db.all(getTodosQuery)
          response.send(data.map(eachItem => outPutResult(eachItem)))
        } else {
          response.status(400)
          response.send('Invalid Todo Priority')
        }
      } else {
        response.status(400)
        response.send('Invalid Todo Category')
      }

      break

    case hasPriorityProperty(request.query):
      if (priority === 'HIGH' || priority === 'MEDIUM' || priority === 'LOW') {
        getTodosQuery = `
                    SELECT
                        *
                    FROM
                        todo 
                    WHERE
                        todo LIKE '%${search_q}%' AND
                        priority = '${priority}' ;`
        data = await db.all(getTodosQuery)
        response.send(data.map(eachItem => outPutResult(eachItem)))
      } else {
        response.status(400)
        response.send('Invalid Todo Priority')
      }

      break

    case hasStatusProperty(request.query):
      if (status === 'TO DO' || status === 'IN PROGRESS' || status === 'DONE') {
        getTodosQuery = `
                    SELECT
                        *
                    FROM
                        todo 
                    WHERE
                        todo LIKE '%${search_q}%'
                        AND status = '${status}' ;`
        data = await db.all(getTodosQuery)
        response.send(data.map(eachItem => outPutResult(eachItem)))
      } else {
        response.status(400)
        response.send('Invalid Todo Status')
      }

      break

    case hasSearchProperty(request.query):
      getTodosQuery = `
        SELECT
          *
        FROM
          todo 
        WHERE
          todo LIKE '%${search_q}%';`

      data = await db.all(getTodosQuery)
      response.send(data.map(eachItem => outPutResult(eachItem)))

      break

    case hasCategoryProperty(request.query):
      if (
        category === 'WORK' ||
        category === 'HOME' ||
        category === 'LEARNING'
      ) {
        getTodosQuery = `
                    SELECT
                        *
                    FROM
                        todo 
                    WHERE
                      todo LIKE '%${search_q}%' AND 
                      category = '${category}' ;`
        data = await db.all(getTodosQuery)
        response.send(data.map(eachItem => outPutResult(eachItem)))
      } else {
        response.status(400)
        response.send('Invalid Todo Category')
      }

      break

    default:
      getTodosQuery = `
                SELECT
                  *
                FROM
                  todo;`
      data = await db.all(getTodosQuery)
      response.send(data.map(eachItem => outPutResult(eachItem)))
  }
})

//Get Todo API
app.get('/todos/:todoId/', async (request, response) => {
  const {todoId} = request.params
  const getTodoQuery = `SELECT
                          *
    FROM
      todo
    WHERE
      id = ${todoId};`
  const todo = await db.get(getTodoQuery)
  response.send(outPutResult(todo))
})

//Get Agenda API
app.get('/agenda/', async (request, response) => {
  const {date} = request.query
  //console.log(isMatch(date, 'yyyy-MM-dd'))

  if (isMatch(date, 'yyyy-MM-dd')) {
    const newDate = format(new Date(date), 'yyyy-MM-dd')
    //console.log(newDate)
    const requestArrayQuery = `
                    SELECT
                      *
                    FROM
                      todo
                    WHERE
                      due_date = '${newDate}';`

    const responseResult = await db.all(requestArrayQuery)
    response.send(responseResult.map(eachItem => outPutResult(eachItem)))
  } else {
    response.status(400)
    response.send('Invalid Due Date')
  }
})

//Post Todo API
app.post('/todos/', async (request, response) => {
  const todoDetails = request.body
  const {id, todo, priority, status, category, dueDate} = todoDetails
  if (priority === 'HIGH' || priority === 'MEDIUM' || priority === 'LOW') {
    if (status === 'TO DO' || status === 'IN PROGRESS' || status === 'DONE') {
      if (
        category === 'WORK' ||
        category === 'HOME' ||
        category === 'LEARNING'
      ) {
        if (isMatch(dueDate, 'yyyy-MM-dd')) {
          const newDate = format(new Date(dueDate), 'yyyy-MM-dd')

          const addTodoQuery = `INSERT INTO
              todo (id, todo, priority, status, category, due_date)
              VALUES
                (
                  ${id},
                  '${todo}',
                  '${priority}',
                  '${status}',
                  '${category}',
                  '${newDate}'
                );`

          await db.run(addTodoQuery)
          response.send('Todo Successfully Added')
        } else {
          response.status(400)
          response.send('Invalid Due Date')
        }
      } else {
        response.status(400)
        response.send('Invalid Todo Category')
      }
    } else {
      response.status(400)
      response.send('Invalid Todo Status')
    }
  } else {
    response.status(400)
    response.send('Invalid Todo Priority')
  }
})

//Put Todo API
app.put('/todos/:todoId/', async (request, response) => {
  const {todoId} = request.params
  let updatedColumn = ''
  const requestBody = request.body

  const priviousTodoQuery = `
    SELECT * FROM todo
    WHERE id = ${todoId};
  `
  const priviousTodo = await db.get(priviousTodoQuery)

  const {
    todo = priviousTodo.todo,
    priority = priviousTodo.priority,
    status = priviousTodo.status,
    category = priviousTodo.category,
    dueDate = priviousTodo.dueDate,
  } = request.body

  let updateTodoQuery = ''

  switch (true) {
    case requestBody.status !== undefined:
      if (status === 'TO DO' || status === 'IN PROGRESS' || status === 'DONE') {
        updateTodoQuery = `UPDATE
                    todo
                  SET
                    todo = '${todo}', priority ='${priority}', status = '${status}', category = '${category}', due_date = '${dueDate}'
                  WHERE
                    id = ${todoId};`

        await db.run(updateTodoQuery)
        response.send(`Status Updated`)
      } else {
        response.status(400)
        response.send('Invalid Todo Status')
      }

      break

    case requestBody.priority !== undefined:
      if (priority === 'HIGH' || priority === 'MEDIUM' || priority === 'LOW') {
        updateTodoQuery = `UPDATE
                    todo
                  SET
                    todo = '${todo}', priority ='${priority}', status = '${status}', category = '${category}', due_date = '${dueDate}'
                  WHERE
                    id = ${todoId};`

        await db.run(updateTodoQuery)
        response.send(`Priority Updated`)
      } else {
        response.status(400)
        response.send('Invalid Todo Priority')
      }

      break

    case requestBody.todo !== undefined:
      updateTodoQuery = `UPDATE
                    todo
                  SET
                    todo = '${todo}', priority ='${priority}', status = '${status}', category = '${category}', due_date = '${dueDate}'
                  WHERE
                    id = ${todoId};`

      await db.run(updateTodoQuery)
      response.send(`Todo Updated`)

      break

    case requestBody.category !== undefined:
      if (
        category === 'WORK' ||
        category === 'HOME' ||
        category === 'LEARNING'
      ) {
        updateTodoQuery = `UPDATE
                    todo
                  SET
                    todo = '${todo}', priority ='${priority}', status = '${status}', category = '${category}', due_date = '${dueDate}'
                  WHERE
                    id = ${todoId};`

        await db.run(updateTodoQuery)
        response.send(`Category Updated`)
      } else {
        response.status(400)
        response.send('Invalid Todo Category')
      }

      break

    case requestBody.dueDate !== undefined:
      if (isMatch(dueDate, 'yyyy-MM-dd')) {
        const newDate = format(new Date(dueDate), 'yyyy-MM-dd')
        updateTodoQuery = `UPDATE
                    todo
                  SET
                    todo = '${todo}', priority ='${priority}', status = '${status}', category = '${category}', due_date = '${newDate}'
                  WHERE
                    id = ${todoId};`

        await db.run(updateTodoQuery)
        response.send(`Due Date Updated`)
      } else {
        response.status(400)
        response.send('Invalid Due Date')
      }
      break
  }
})

//Delete Todo API
app.delete('/todos/:todoId/', async (request, response) => {
  const {todoId} = request.params
  const deleteTodoQuery = `DELETE FROM 
      todo 
    WHERE
      id = ${todoId};`
  await db.run(deleteTodoQuery)
  response.send('Todo Deleted')
})

module.exports = app
