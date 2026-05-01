"""
 ↩️ 被回复数量排行榜 TOP5 的采集逻辑需要优化
 点赞数量排行榜 TOP5  和  点赞数与评论长度散点图 可以去除一个， 散点图那个可以加一个事件  Done
 采集代码加一个去重逻辑
"""
"""
我的csv表格中有以下几个字段：comment_id conmment  parent_str，comment_id 代表的是当前的评论主键ID  ，parent_str 表示的是 当前评论回复的哪一条评论主键ID，同时parent_str也可以中comment_id中找到，那是不是就可以形成了一个闭环，当某条数据的parent_str不为空，那么该条数据一定是回复parent_str的数据，那么我再根据parent_str在comment_id中寻找，如果找到了且该条数据依旧存在parent_str，那是不是可以直到找到parent_str为空的数据，那么这样的一个链条就算是结束。同时每条数据我又新增了一个字段叫做avatar，保存当前用户的头像，还有昵称字段nickname。这样的链条如果有长度，请找出TOP3长度的对话链条。并且在前端用类似微信对话的形式表示。
"""