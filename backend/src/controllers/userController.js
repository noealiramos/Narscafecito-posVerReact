import * as userService from '../services/userService.js';

export async function getUsers(req, res, next) {
  try {
    const result = await userService.getUsers(req.query);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getUserById(req, res, next) {
  try {
    const user = await userService.getUserById(req.params.id);
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
}

export async function createUser(req, res, next) {
  try {
    const user = await userService.createUser(req.body);
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
}

export async function updateUser(req, res, next) {
  try {
    const user = await userService.updateUser(req.params.id, req.body);
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const user = await userService.deactivateUser(req.params.id);
    res.status(200).json({
      message: 'User deactivated successfully',
      user,
    });
  } catch (error) {
    next(error);
  }
}
