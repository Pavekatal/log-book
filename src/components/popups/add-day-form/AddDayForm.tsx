'use client';

import { useAppDispatch, useAppSelector } from '@/src/store/store';
import Button from '../../added-btn/AddedBtn';
import {
  setDays,
  setIsShowMessage,
  setMessage,
  setOpenAddFormDay,
  setToday,
} from '@/src/store/features/taskSlice';
import MessageForm from '../message-form/MessageForm';
import { getDays, postDay } from '@/src/services/days/daysAPI';
import axios from 'axios';

export default function AddDayForm() {
  const dispatch = useAppDispatch();
  const { days, currentUser, message, isShowMessage } = useAppSelector(
    (state) => state.tasks,
  );

  // const isToday = days.map((day) => day._idDay)[0];
  // console.log('isToday: ', isToday);

  const onAddedDay = async (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ) => {
    e.preventDefault();
    try {
      // dispatch(setToday(isToday));
      const newDay = await postDay({ userId: currentUser || undefined });
      const updatedDays = await getDays();
      dispatch(setDays(updatedDays));

      const getToday = updatedDays.map((day) => day._idDay)[0];
      dispatch(setToday(getToday));
      dispatch(setOpenAddFormDay(false));
      dispatch(setIsShowMessage(true));
      dispatch(setMessage('Новый день добавлен успешно'));
    } catch (err: unknown) {
      const serverError = axios.isAxiosError(err)
        ? err.response?.data.error
        : undefined;

      dispatch(setIsShowMessage(true));
      dispatch(setMessage(serverError || 'Ошибка при добавлении дня'));
    }
  };

  const onFormClick = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    e.stopPropagation();
  };

  return (
    <div>
      <div
        className="fixed inset-0 bg-black opacity-50 z-40"
        aria-hidden="true"
      />
      <div
        onClick={onFormClick}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 min-w-92.75 min-h-50 p-5 z-50 popup-form-task shadow-[0px_4px_67px_-12px_rgba(0,0,0,1)] flex flex-col justyfy-center items-center gap-5"
      >
        <h6 className="text-center text-[24px] font-extralight ">
          Добавление нового дня
        </h6>

        <p className=" font-light text-[16px]">
          При создании нового дня статус выполнения ежедневных задач будет
          сброшен, в новый день будут перенесены невыполненые текущие задачи из
          вчерашнего дня
        </p>

        <div className="flex items-end justify-center">
          <Button
            onClick={onAddedDay}
            className="font-light hover:scale-101 hover:shadow-[0px_4px_67px_-12px_rgba(0,0,0,1)]"
          >
            Добавить день
          </Button>
        </div>
      </div>
      {isShowMessage && <MessageForm message={message} />}
    </div>
  );
}
