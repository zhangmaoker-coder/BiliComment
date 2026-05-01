
from DrissionPage import ChromiumPage, ChromiumOptions
from DrissionPage.common import Settings
Settings.set_raise_when_click_failed(True)
import time
from datetime import datetime
import random
import string
import os
# 新增线程模块
from threading import Thread
from queue import Queue
import csv
import logging
import os
from logging.handlers import RotatingFileHandler
import traceback
# 数据处理（后台线程）
class LoggerManager:
    """
    日志管理器，用于创建和配置日志
    """
    @staticmethod
    def create_logger(name, log_dir='logs', log_level=logging.INFO):
        """
        创建日志记录器
        
        :param name: 日志记录器名称
        :param log_dir: 日志文件存储目录
        :param log_level: 日志级别
        :return: 配置好的日志记录器
        """
        # 确保日志目录存在
        os.makedirs(log_dir, exist_ok=True)
        
        # 创建日志记录器
        logger = logging.getLogger(name)
        logger.setLevel(log_level)
        
        # 防止重复添加处理器
        if not logger.handlers:
            # 创建文件处理器（按大小轮转）
            log_file_path = os.path.join(log_dir, f'{name}.log')
            file_handler = RotatingFileHandler(
                log_file_path, 
                maxBytes=10*1024*1024,  # 10MB
                backupCount=5,
                encoding='utf-8'
            )
            
            # 创建控制台处理器
            console_handler = logging.StreamHandler()
            
            # 创建格式化器
            formatter = logging.Formatter(
                '%(asctime)s - %(name)s - %(levelname)s - %(message)s',
                datefmt='%Y-%m-%d %H:%M:%S'
            )
            
            # 设置处理器的格式和级别
            file_handler.setFormatter(formatter)
            file_handler.setLevel(log_level)
            
            console_handler.setFormatter(formatter)
            console_handler.setLevel(log_level)
            
            # 添加处理器到日志记录器
            logger.addHandler(file_handler)
            logger.addHandler(console_handler)
        
        return logger
class DataProcessor(Thread):
    def __init__(self, queue,noteid):
        super().__init__()
        self.queue = queue
        self.comment_count = 0
        self.bbvid = noteid
        # CSV文件初始化
        self.filename = f"{noteid}-{self.generate_random_string()}-comment.csv"
        # 添加sub_comment_count
        # # main_id comment_id conmment time_ym time_h ip_location like_count   sub_comment_count   nickname user_id user_id
        self.fieldnames = ['main_id','comment_id','conmment','time_ym', 'time_h', 'ip_location', 'like_count','sub_comment_count','user_id','maoker','nickname','sex','conmmentLen','current_level','parent_reply_member',"rootid","rootcontent","parent_str","avatar"]
        print("数据处理线程启动")
    def _save_to_csv(self, comments,maoker,rootid,rootcontent):
        """将评论批量写入CSV文件"""
        try:
            write_header = not os.path.exists(self.filename)
            with open(self.filename, 'a', newline='', encoding='utf-8-sig') as f:
                writer = csv.DictWriter(f, fieldnames=self.fieldnames, delimiter=',', escapechar='\\', quotechar='"', quoting=csv.QUOTE_MINIMAL)
                if write_header:
                    writer.writeheader()
                # 处理单条评论数据 rcount
                for comment in comments:
                    time_ym,time_h = self.get_timestamp_details(comment.get('ctime', '0'))
                    ip_location = comment.get('reply_control', {}).get('location', '')
                    ip_location = ip_location.split("：")[-1]
                    conmment =  comment.get('content', {}).get('message', '')

                    writer.writerow({
                        'main_id':self.bbvid,
                        'comment_id': str(comment.get('rpid', ''))+"_",
                        'sub_comment_count': comment.get('rcount', ''),
                        'user_id': str(comment.get('member', {}).get('mid', ''))+"_",
                        'conmment': conmment,
                        'nickname': comment.get('member', {}).get('uname', ''),
                        'like_count': comment.get('like', 0),
                        'ip_location': ip_location,
                        'time_ym': time_ym+"_",
                        'time_h': time_h,
                        'maoker': maoker,
                        'sex':comment.get('member', {}).get('sex', ''),
                        'current_level':comment.get('member', {}).get('level_info', {}).get('current_level', {}),
                        'conmmentLen': len(conmment),
                        'parent_reply_member': str(str(comment.get('parent_reply_member', {}).get('mid', {}))+"_").replace("{}_","") ,
                        'rootid':rootid,
                        'rootcontent':rootcontent,
                        'parent_str':str(comment.get('parent_str', 0))+"_",
                        'avatar':""
                    })
            print(f"成功保存{len(comments)}条评论到{self.filename}")
        except Exception as e:
            print(f"写入CSV文件失败: {e}")
            print(traceback.format_exc())
    def run(self):
        while True:
            try:
                # 从队列获取数据
                data = self.queue.get()
                maoker = data.get('maoker', '')
                # 校验数据有效性
                if data and 'data' in data and 'replies' in data['data']:
                    comments = data['data']['replies']
                    rootid = data['data'].get('root', {}).get('rpid', '')
                    rootcontent = data['data'].get('root', {}).get('content', {}).get('message', '')
                    print(rootid)
                    print(rootcontent)
                    sub_comments = []
                    # 获取一级评论中的二级评论 这里有优化空间
                    for comment in comments:
                        tempList = comment.get('replies', [])
                        if tempList is not None and len(tempList)>0 :
                            for sub_comment in tempList:
                                sub_comments.append(sub_comment)
                    self.comment_count =self.comment_count+  len(comments)  + len(sub_comments)
                    print(f"累计评论数: {self.comment_count}")
                    self._save_to_csv(comments + sub_comments,maoker,str(rootid)+"_",rootcontent)
                # 处理队列完成信号
                self.queue.task_done()
            except Exception as e:
                print(f"数据处理异常: {e}")
                print(traceback.format_exc())

    def generate_random_string(self,length=5):
        characters = string.ascii_letters + string.digits
        return ''.join(random.choice(characters) for _ in range(length))

    # 将时间戳转换为时间字符串
    def get_timestamp_details(self,timestamp):
        if timestamp == 0:
            return "0"
        # 更准确的毫秒级判断
        if timestamp > 1e10:  # 时间戳大于 10000000000 (2286-11-20 17:46:40)
            timestamp = timestamp / 1000
        
        dt = datetime.fromtimestamp(timestamp)
        # 使用f-string补零格式化
        
        return f"{dt.year:04d}-{dt.month:02d}-{dt.day:02d}",f"{dt.hour:02d}:{00}"

    def remove_huifu(self,text):
        """
        删除形如 "回复 @用户名 :" 的前缀，包括冒号
        输入：一行字符串
        输出：删除前缀后的内容（冒号之后的部分）
        """
        # 如果不是字符串类型，直接返回
        if not isinstance(text, str):
            return text
            
        # 如果不是以"回复 @"开头，直接返回原字符串
        if not text.startswith("回复 @"):
            return text

        # 找第一个冒号的位置
        colon_index = text.find(':')
        
        # 如果没找到冒号，返回原字符串
        if colon_index == -1:
            return text

        # 返回冒号之后的内容，并去除前后空格
        return text[colon_index + 1:].strip()


def main(url,csvname):
    data_queue = Queue()
    DataProcessor(data_queue,csvname).start()
    pageurl = url
    co = ChromiumOptions()
    # co.no_imgs(True)
    dp = ChromiumPage(co)
    dp.listen.start('/x/v2/reply/wbi/main')
    dp.get(pageurl)
    time.sleep(5)


    # 加载所有一级评论
    one_starttime = time.perf_counter()
    hasMore = True
    # 暂停视频播放
    dp.run_js_loaded('''
    document.querySelector("#bilibili-player > div > div > div.bpx-player-primary-area > div.bpx-player-video-area > div.bpx-player-video-perch > div > video").pause()
    ccc = document.getElementById("commentapp")
    ''')
    while hasMore :
        time.sleep(random.uniform(2, 5))
        # dp调用JavaScript下滑  如果下滑过程中 加载了两个请求 那就是遗漏数据了
        # dp.run_js_loaded('''
        #     ccc.scrollIntoView(false)
        # ''')
        dp.scroll.to_bottom()
        if dp.listen.wait_silent(timeout=30, targets_only=True):
            res = dp.listen.wait()
            try:
                jsondata = res.response.body
                # 增加数据有效性校验
                if jsondata and 'data' in jsondata:
                    hasMore = not jsondata['data']['cursor']['is_end']
                    # todo 判断长度 如何有值再传入
                    jsondata["maoker"] = "一级评论"
                    data_queue.put(jsondata)
                else:
                    print("无效的接口响应数据")
                    #重新下滑 再次获取
                    continue
            except Exception as e:
                print(traceback.format_exc())
                print(f"解析JSON数据失败: {e}")
                continue
        else:
            print(f"等待时间过久 未请求到数据,使用window.scrollBy(0, 1000)滑动")
            dp.run_js_loaded('''
                window.scrollBy(0, 1000)
            ''')
            continue  # 如果未请求到数据，结束点击当前按钮
        if hasMore == False:
            break
        dp.scroll.up(80)
        # 被测量的代码
        one_endtime = time.perf_counter()
        print(f"共耗时: {one_endtime - one_starttime:.3f} 秒")
    print("更换加载目标")
    # 重新设置监听目标 114+27 141
    dp.listen.set_targets('/x/v2/reply/reply')


    # 初始化：获取第一个"加载更多"按钮
    def get_first_load_more_button():
        """获取第一个可用的'加载更多'按钮"""
        button_info = dp.run_js('''
            const feedElement = document.querySelector("#commentapp > bili-comments").shadowRoot.querySelector("#feed");
            const threadRenderers = feedElement.querySelectorAll("bili-comment-thread-renderer");
            
            for (let i = 0; i < threadRenderers.length; i++) {
                const thread = threadRenderers[i];
                const replies = thread.shadowRoot.querySelector("#replies > bili-comment-replies-renderer");
                if (replies) {
                    const viewButton = replies.shadowRoot.querySelector("#view-more");
                    if (viewButton && viewButton.offsetParent !== null) {
                        return {
                            index: i,
                            exists: true
                        };
                    }
                }
            }
            return { exists: false };
        ''')
        return button_info

    # 初始化：获取第一个"下一页"按钮
    def get_first_next_button():
        """获取第一个可用的'下一页'按钮"""
        button_info = dp.run_js('''
            const feedElement = document.querySelector("#commentapp > bili-comments").shadowRoot.querySelector("#feed");
            const threadRenderers = feedElement.querySelectorAll("bili-comment-thread-renderer");
            
            for (let i = 0; i < threadRenderers.length; i++) {
                const thread = threadRenderers[i];
                const replies = thread.shadowRoot.querySelector("#replies > bili-comment-replies-renderer");
                if (replies) {
                    const pagination = replies.shadowRoot.querySelector("#pagination-body");
                    if (pagination) {
                        const buttons = pagination.querySelectorAll("bili-text-button");
                        for (let j = 0; j < buttons.length; j++) {
                            const btn = buttons[j];
                            if (btn.innerText === "下一页" && btn.offsetParent !== null) {
                                return {
                                    threadIndex: i,
                                    buttonIndex: j,
                                    exists: true
                                };
                            }
                        }
                    }
                }
            }
            return { exists: false };
        ''')
        return button_info

    # 主循环：交替处理"加载更多"和"下一页"
    load_more_count = 0
    next_page_count = 0

    while True:
        time.sleep(random.uniform(2, 5))
        
        # 步骤1：检查是否有"下一页"按钮
        next_btn = get_first_next_button()
        
        if next_btn.get('exists'):
            print(f"✓ 检测到'下一页'按钮（第{next_page_count + 1}次）")
            
            # 点击"下一页" buttons[{next_btn['buttonIndex']}].click();
            try:
                dp.run_js(f'''
                    const feedElement = document.querySelector("#commentapp > bili-comments").shadowRoot.querySelector("#feed");
                    const threadRenderers = feedElement.querySelectorAll("bili-comment-thread-renderer");
                    const thread = threadRenderers[{next_btn['threadIndex']}];
                    const replies = thread.shadowRoot.querySelector("#replies > bili-comment-replies-renderer");
                    const pagination = replies.shadowRoot.querySelector("#pagination-body");
                    const buttons = pagination.querySelectorAll("bili-text-button");
                    const nextButton = buttons[{next_btn['buttonIndex']}];
                // 滚动到按钮位置
            nextButton.scrollIntoView({{ behavior: 'smooth', block: 'center' }});
            
            // 稍等一下让滚动完成
            setTimeout(() => {{
                nextButton.click();
            }}, 300);

                    
                ''')
                
                # 等待并监听响应
                if dp.listen.wait_silent(timeout=30, targets_only=True):
                    res = dp.listen.wait()
                    jsondata = res.response.body
                    if jsondata and 'data' in jsondata:
                        jsondata["maoker"] = f"下一页_{next_page_count + 1}"
                        data_queue.put(jsondata)
                        print(f"✓ '下一页'点击成功，已采集数据")
                        next_page_count += 1
                        continue  # 继续检查是否还有下一页
                else:
                    print("⚠️ 点击'下一页'后未收到响应")
                    
            except Exception as e:
                print(traceback.format_exc())
                print(f"✗ 点击'下一页'失败: {e}")
        
        # 步骤2：如果没有"下一页"，检查是否有"加载更多"
        else:
            load_more_btn = get_first_load_more_button()
            
            if load_more_btn.get('exists'):
                print(f"✓ 检测到'加载更多'按钮（第{load_more_count + 1}个）")
                
                # 点击"加载更多"
                # viewButton.querySelector("bili-text-button").click();
                try:
                    dp.run_js(f'''
                        const feedElement = document.querySelector("#commentapp > bili-comments").shadowRoot.querySelector("#feed");
                        const threadRenderers = feedElement.querySelectorAll("bili-comment-thread-renderer");
                        const thread = threadRenderers[{load_more_btn['index']}];
                        const replies = thread.shadowRoot.querySelector("#replies > bili-comment-replies-renderer");
                        const viewButton = replies.shadowRoot.querySelector("#view-more");
                                    // 滚动到按钮位置
            viewButton.scrollIntoView({{ behavior: 'smooth', block: 'center' }});
            
            // 稍等一下让滚动完成
            setTimeout(() => {{
                viewButton.querySelector("bili-text-button").click();
            }}, 300);
                    ''')
                    
                    # 等待并监听响应
                    if dp.listen.wait_silent(timeout=30, targets_only=True):
                        res = dp.listen.wait()
                        jsondata = res.response.body
                        if jsondata and 'data' in jsondata:
                            jsondata["maoker"] = f"加载更多_{load_more_count + 1}"
                            data_queue.put(jsondata)
                            print(f"✓ '加载更多'点击成功，已采集数据")
                            load_more_count += 1
                            next_page_count = 0  # 重置下一页计数器，准备处理新加载内容的分页
                            continue  # 点击后继续循环，检查是否有下一页
                    else:
                        print("⚠️ 点击'加载更多'后未收到响应")
                        
                except Exception as e:
                    print(traceback.format_exc())
                    print(f"✗ 点击'加载更多'失败: {e}")
            
            # 步骤3：既没有"下一页"也没有"加载更多"，退出循环
            else:
                print("✓ 未检测到'加载更多'和'下一页'按钮，采集完成")
                print(f"  总计点击'加载更多': {load_more_count} 次")
                print(f"  总计点击'下一页': {next_page_count} 次")
                break
    one_endtime = time.perf_counter()
    print(f"共耗时: {one_endtime - one_starttime:.3f} 秒")
    print("✅ 采集流程全部完成")
    dp.quit()
    print("采集完成")
if __name__ == '__main__':
    videolist = ["https://www.bilibili.com/video/BV1XAN3zmEgj/?spm_id_from=333.1007.tianma.1-2-2.click&vd_source=a2e401c1b68574d8741cfa970a642dcf"]
    for bvid in videolist:
        number = bvid.split("/")[4]
        print(number)
        main(bvid,number)
