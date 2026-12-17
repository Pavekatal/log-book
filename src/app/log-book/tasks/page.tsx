'use client';

import Button from '@/src/components/added-btn/AddedBtn';
import AddDayForm from '@/src/components/popups/add-day-form/AddDayForm';

import AddTaskForm from '@/src/components/popups/add-task-form/AddTaskForm';
import MessageForm from '@/src/components/popups/message-form/MessageForm';
import ScrollContainer from '@/src/components/scroll-container/ScrollContainer';
import TaskCard from '@/src/components/task-card/TaskCard';
import { deleteDay, getDays } from '@/src/services/days/daysAPI';

import {
  setDays,
  setIsShowMessage,
  setMessage,
  setOpenAddFormDay,
  setOpenAddFormTask,
  setToday,
} from '@/src/store/features/taskSlice';
import { useAppDispatch, useAppSelector } from '@/src/store/store';
import axios from 'axios';

export default function TasksPage() {
  const dispatch = useAppDispatch();
  const {
    openAddFormTask,
    openAddFormDay,
    days,
    message,
    isShowMessage,
    today,
  } = useAppSelector((state) => state.tasks);

  const onOpenAddFormTask = () => {
    dispatch(setOpenAddFormTask(!openAddFormTask));
  };
  // console.log('today: ', today);

  const onDeleteDay = async (idDay: string) => {
    if (!idDay) {
      return;
    }

    const deleteСonfirm = confirm(
      'Вы действительно хотите удалить день? После удаления дня будут удалены и созданные задачи в нем',
    );

    if (!deleteСonfirm) {
      dispatch(setMessage('Удаление дня отменено'));
      dispatch(setIsShowMessage(true));
      return;
    }

    try {
      await deleteDay(idDay);

      const updatedDays = await getDays();
      dispatch(setDays(updatedDays));

      const getToday = updatedDays.map((day) => day._idDay)[0];
      dispatch(setToday(getToday));

      dispatch(setMessage('День успешно удален'));
      dispatch(setIsShowMessage(true));
    } catch (err: unknown) {
      const serverError = axios.isAxiosError(err)
        ? err.response?.data.error
        : undefined;

      dispatch(setMessage(serverError || 'Произошла ошибка при удалении'));
      dispatch(setIsShowMessage(true));
    }
  };

  const onOverlayClick = () => {
    if (openAddFormTask) {
      dispatch(setOpenAddFormTask(false));
    }

    if (openAddFormDay) {
      dispatch(setOpenAddFormDay(false));
    }

    if (isShowMessage) {
      dispatch(setIsShowMessage(false));
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 text-center w-full">
      <ScrollContainer className="w-full max-h-[95vh] ">
        {days.map((day, index) => {
          const isEditTable = index === 0;
          return (
            <div
              key={day._idDay}
              className=" h-auto px-5.25 py-5 border-[0.5px] border-white/50 rounded-[20px] backdrop-filter backdrop-blur-[5px] bg-white/10 flex flex-col gap-4 "
            >
              <div className="flex items-center gap-5">
                <span className="text-[24px] font-light flex">
                  {day.currentDay.split('-').reverse().join('.')}
                </span>

                {isEditTable && (
                  <div className="flex gap-2">
                    <Button
                      className="btn-add hover:scale-101"
                      onClick={onOpenAddFormTask}
                    >
                      Добавить задачу
                    </Button>

                    <Button
                      className="btn-delete  hover:scale-101"
                      onClick={() => onDeleteDay(day._idDay)}
                    >
                      Удалить день
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex gap-3.5 flex-wrap ">
                <p className="font-extralight ">Ежедневные</p>
                <div className="flex  gap-3.5 flex-wrap w-full py-3  border-t border-t-white/20 border-b border-b-white/20">
                  {day.daily.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      isEditTable={isEditTable}
                    />
                  ))}
                </div>
                <p className="font-extralight ">Текущие</p>
                <div className="flex gap-3.5 flex-wrap pb-3">
                  {day.current.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      isEditTable={isEditTable}
                    />
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </ScrollContainer>
      <div onClick={onOverlayClick}>
        {openAddFormTask && <AddTaskForm />}
        {openAddFormDay && <AddDayForm />}
      </div>
      <div onClick={onOverlayClick}>
        {isShowMessage && <MessageForm message={message} />}
      </div>
    </div>
  );
}
